// Coordinates are in the original landscape, measured from its upper left.
export const landscapeLight = `
varying vec2 screen;
uniform sampler2D art;
uniform vec2 extent, center;
uniform float t, room;

float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
            mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float glow(vec2 p,vec2 pos,vec2 spread){
 vec2 d=(p-pos)/spread;
 return exp(-dot(d,d));
}
float mist(vec2 p,float h){
 vec2 v=vec2(p.x*6.-t*.17,p.y*25.+.18*sin(t*.47));
 return (noise(v)+.44*noise(v*2.3+t*.21))*exp(-90.*(p.y-h)*(p.y-h));
}
float sparkle(vec2 p){
 vec2 v=p*vec2(56.,370.);
 float n=noise(v+vec2(t*.6,t*3.))+noise(v*.53-vec2(t*1.2,t*2.));
 return smoothstep(1.22,1.88,n);
}
vec3 beacon(vec2 p,vec2 pos){
 return glow(p,pos,vec2(.014,.024))*vec3(1.,.14,.05)*pow(.5+.5*sin(t*3.6),7.);
}
void main(){
 vec2 uv=center+(screen-.5)*extent;
 vec2 p=vec2(uv.x,1.-uv.y);
 vec3 c=texture2D(art,uv).rgb;
 // Local contrast on distant snow and rock, excluding the lower foreground.
 float ridgeHeight=room==1.?.52:room==2.?.255:room==4.?.37:.19;
 float ridge=1.-smoothstep(.06,.21,abs(p.y-ridgeHeight));
 if(ridge>0.){
 vec3 low=texture2D(art,uv,2.6).rgb;
 c=max(vec3(0.),c+.31*ridge*(c-low));
 }
 vec3 sun=vec3(1.,.68,.32);
 if(room==0.){
 c+=vec3(.18,.22,.24)*mist(p,.32);
 float lake=glow(p,vec2(.318,.74),vec2(.12,.051));
 float river=glow(p,vec2(.59,.92),vec2(.086,.088));
 c+=vec3(.57,.85,.93)*sparkle(p)*(lake+river);
 float falls=glow(p,vec2(.19,.442),vec2(.018,.084))+glow(p,vec2(.279,.625),vec2(.029,.052));
 c+=falls*.56*noise(p*vec2(240.,48.)-vec2(0.,t*17.));
 }else if(room==1.){
 vec2 cell=p*vec2(97.,55.);
 float seed=hash(floor(cell));
 float star=1.-smoothstep(.01,.135,length(fract(cell)-.5));
 c+=vec3(.75,.85,1.)*star*step(.925,seed)*pow(.5+.5*sin(t*2.6+seed*400.),3.)*step(p.y,.417)*step(p.x,.69);
 float age=mod(t+1.,6.8);
 vec2 d=p-vec2(.68-.32*age,.028+.19*age);
 c+=vec3(.72,.86,1.)*exp(-abs(d.y+.594*d.x)*780.-abs(d.x)*29.)*smoothstep(-.007,.001,d.x)*(1.-smoothstep(.68,1.,age));
 c+=beacon(p,vec2(.765,.137))+beacon(p,vec2(.969,.385));
 c+=mist(p,.8)*vec3(.047,.061,.09);
 }else if(room==2.){
 float curtain=glow(p,vec2(.45-.15*(p.y-.42),.462),vec2(.037,.091));
 float wheel=glow(p,vec2(.751+.42*pow(abs(p.y-.55),1.45),.37),vec2(.014,.19));
 float stream=noise(vec2((p.x+.17*p.y)*265.,p.y*40.-t*14.));
 c+=vec3(.58,.79,1.)*(curtain+wheel)*stream*.75;
 c+=vec3(.21,.25,.29)*mist(p,.6)*glow(p,vec2(.43,.6),vec2(.1,.1));
 float heat=.72+.24*sin(t*8.)+.16*sin(t*13.1);
 c+=vec3(1.,.27,.028)*heat*(glow(p,vec2(.09,.68),vec2(.075,.12))+.13*glow(p,vec2(.31,.87),vec2(.24,.085)));
 }else if(room==3.){
 c+=vec3(.21,.22,.19)*mist(p,.36);
 float ray=noise(vec2((p.x-.52*p.y)*34.+sin(.61*t),.12*t));
 c+=sun*ray*.26*glow(p,vec2(.26,.21),vec2(.22,.35));
 c+=sparkle(p)*glow(p,vec2(.174,.83),vec2(.034,.12))*.42;
 }else if(room==4.){
 float ray=noise(vec2((p.x+.27*p.y)*31.+.8*sin(t*.59),t*.14));
 c+=sun*(.06+.27*ray)*glow(p,vec2(.39,.57),vec2(.2,.53));
 c+=sun*(.32+.16*sin(4.*t))*glow(p,vec2(.774,.29),vec2(.037,.072));
 c+=sun*(.28+.15*sin(5.*t))*glow(p,vec2(.715,.37),vec2(.027,.056));
 }else{
 float lake=smoothstep(.545,.59,p.y)*(1.-smoothstep(.77,.81,p.x+.29*(p.y-.6)))*smoothstep(.42,.55,p.x);
 float shaft=glow(p,vec2(.753-.17*(p.y-.6),.71),vec2(.049,.21));
 c+=lake*sparkle(p)*(.072+shaft*1.5)*sun;
 c+=mist(p,.39)*vec3(.12,.079,.094);
 c+=beacon(p,vec2(.933,.294));
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
`;
