// A travelling cloud bank links every destination. The old landscape pans
// out in the same direction that the incoming camera settles.
export const threshold = `
varying vec2 screen;
uniform sampler2D previous;
uniform float progress,aspect,direction;
float hash(vec2 p){
 vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
 float t=progress;
 vec2 q=screen-.5;
 vec2 p=q*vec2(aspect,1.);
 vec2 wind=vec2(t*direction,-.14*t);
 vec2 v=p*vec2(2.5,5.)+wind*1.8;
 float cloud=.54*noise(v)+.27*noise(v*2.1+wind)+.13*noise(v*4.4)+.06*noise(v*9.);
 float distanceToMist=(t-.5)*2.36+q.x*direction+.13*q.y+.32*(cloud-.5);
 float old=1.-smoothstep(-.16,.16,distanceToMist);
 vec2 uv=.5+q*(1.-.22*t)+vec2(.105*t*direction,-.012*t);
 vec3 color=texture2D(previous,uv).rgb;
 float fog=exp(-11.*distanceToMist*distanceToMist)*(.55+.54*cloud);
 fog*=smoothstep(0.,.2,t)*(1.-smoothstep(.8,1.,t));
 vec3 haze=mix(vec3(.26,.37,.41),vec3(1.,.88,.69),clamp(cloud*.94+.26*q.y,0.,1.));
 float alpha=old+(1.-old)*fog;
 gl_FragColor=vec4(mix(color,haze,fog/max(alpha,.001)),alpha);
}`;
