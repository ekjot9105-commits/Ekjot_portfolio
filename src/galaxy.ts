import * as T from "three";

// A seamless noise tile keeps the cost of the sky independent of star count.
export function galaxy(random: () => number) {
	const pixels = Uint8Array.from({ length: 256 * 256 }, () => random() * 256);
	const noise = new T.DataTexture(pixels, 256, 256, T.RedFormat);
	noise.wrapS = noise.wrapT = T.RepeatWrapping;
	noise.magFilter = T.LinearFilter;
	noise.minFilter = T.LinearMipmapLinearFilter;
	noise.generateMipmaps = true;
	noise.needsUpdate = true;
	const sky = new T.Mesh(
		new T.SphereGeometry(206, 64, 32),
		new T.ShaderMaterial({
			side: T.BackSide,
			depthWrite: false,
			uniforms: { tile: { value: noise } },
			vertexShader: `varying vec3 direction;
 void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
			fragmentShader: `varying vec3 direction;uniform sampler2D tile;
 float clouds(vec2 p){
 float f=0.,weight=.52;
 for(int i=0;i<6;i++){
 f+=weight*texture2D(tile,p).r;
 p=mat2(1.66,-1.25,1.25,1.66)*p+.17;
 weight*=.54;
 }
 return f;
 }
 void main(){
 vec3 n=normalize(direction);
 vec2 p=vec2(n.x+.37*n.z,n.y-.41*n.x+.09*n.z);
 float broad=clouds(p*.027);
 float lane=p.y+.21*(broad-.5);
 float detail=clouds(p*.126+vec2(.0,.016*broad));
 float density=exp(-abs(lane)*8.)*smoothstep(.28,.81,detail*.58+broad*.42);
 float shadow=exp(-abs(lane+.04*(detail-.5))*49.)*smoothstep(.25,.61,detail);
 vec3 tint=mix(vec3(.14,.31,.55),vec3(.66,.36,.23),smoothstep(.42,.74,broad));
 vec3 col=vec3(.009,.019,.046)+tint*density*(1.-.91*shadow)+vec3(.026,.048,.085)*broad;
 gl_FragColor=vec4(col,1.);
 }`,
		}),
	);
	sky.renderOrder = -10;
	return { sky, noise };
}
