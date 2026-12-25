// Screen-space distances are in viewport heights so the brass work stays
// circular on a phone. Only the outgoing frame is sampled here.
export const threshold = `
varying vec2 screen;
uniform sampler2D previous;
uniform float progress, destination, aspect;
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
float line(float d,float w){return 1.-smoothstep(w,w+.0016,abs(d));}
void main(){
 float t=progress;
 vec2 q=screen-.5;
 vec2 p=q*vec2(aspect,1.);
 float r=length(p),a=atan(p.y,p.x);
 float span=.5*length(vec2(aspect,1.));
 float life=smoothstep(0.,.17,t)*(1.-smoothstep(.76,1.,t));
 float field=0.,metal=0.,ink=0.,flare=0.,soft=.019;
 vec3 gold=vec3(1.,.74,.32);
 vec3 light=gold;
 float h=noise(p*8.+vec2(0.,-t*3.))-.5;
 float fine=noise(p*39.+vec2(t*5.,-t*9.))-.5;
 if(destination==1.){
 // A clockwork star chart. Three independently turning scales and compass needles.
 float radius=mix(-.1,span+.13,t);
 field=r-radius;
 float angle=a+t*1.65;
 float major=pow(abs(cos(angle*6.)),80.);
 float tick=pow(abs(cos(angle*60.)),10.);
 float needle=max(0.,1.-abs(sin(4.*a-4.*t))*5.);
 metal=line(field,.003)+line(field-.029,.0009)+line(field-.065,.002)
 +line(field-.071,.0005)+line(field-.048,.006+major*.008)*tick
 +line(field-.042,.021)*major+line(field-.038,.105*needle)*step(.01,needle);
 metal+=line(field-.017-.011*cos(12.*a-9.*t),.0009);
 ink=line(field-.036,.039);
 flare=major+needle;
 light=vec3(.41,.76,1.);
 }else if(destination==2.){
 // A windblown fire front rising out of the lower left.
 field=p.y*.67+q.x*.34+.17*h+.053*fine+.74-t*1.48;
 flare=1.3+2.*fine;
 light=vec3(1.,.25,.037);
 soft=.035;
 metal=line(field+.009,.002);
 }else if(destination==3.){
 // Break through slanting banks of luminous mountain fog.
 field=q.x-.29*p.y+.29*h+.081*fine+.85-1.7*t;
 soft=.14;
 light=vec3(.95,.94,.71);
 flare=.65+fine;
 }else if(destination==4.){
 // Pointed vault with twin ribs, scallops and enamel inlay.
 float w=abs(p.x);
 float k=mix(-.12,span+.3,t);
 float vault=length(vec2(w+.32,max(0.,p.y+.17)))-.32;
 field=vault-k;
 float arc=atan(max(0.,p.y+.17),w+.32)*(.32+max(k,0.))+min(0.,p.y+.17);
 float petal=abs(sin(arc*23.));
 ink=line(field-.068,.074);
 metal=line(field,.004)+line(field-.012,.001)+line(field-.106,.003)
 +line(field-.125,.001)+line(field-.054-.038*petal,.002)
 +line(field-.054+.038*petal,.002)+line(field-.055,.009)*pow(petal,24.);
 flare=.35+.42*petal;
 }else if(destination==5.){
 // The last transmission travels out along the horizon in rippled bands.
 float ripple=.016*sin(p.x*15.+t*12.)+.008*fine;
 field=abs(p.y+.048+ripple)+.068*abs(q.x)+.12-.82*t;
 metal=line(field,.001)+line(field-.025-.015*sin(p.x*12.-t*15.),.0007);
 light=vec3(1.,.43,.27);
 flare=.24+1.8*exp(-22.*p.x*p.x);
 soft=.065;
 }else{
 field=(destination<0.?-p.y:p.y)+.24*h+.063*fine+.74-1.48*t;
 light=vec3(.94,.83,.58);
 soft=.14;
 }
 vec3 rgb=texture2D(previous,q*(1.-.19*t)+.5).rgb;
 rgb*=1.-life*(.33+.23*smoothstep(.0,.7,r));
 float gleam=.72+.21*sin(11.*a+t*12.)+.12*fine;
 rgb=mix(rgb,vec3(.065,.037,.019)+gold*.19*gleam,ink*life);
 float rim=exp(-abs(field)*46.)*(.48+flare*.35);
 float bloom=exp(-abs(field)*11.)*(.14+flare*.19);
 rgb+=life*(metal*gold*gleam+light*(rim+bloom));
 float opacity=smoothstep(-soft,soft,field);
 opacity=max(opacity,life*clamp(ink+metal+rim,0.,1.));
 gl_FragColor=vec4(rgb,mix(1.,opacity,smoothstep(0.,.12,t))*(1.-smoothstep(.89,1.,t)));
}`;
