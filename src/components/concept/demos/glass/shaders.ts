// Adapted from the lens and glass passes in Arquivo Jogável, client/overlay.glsl.js.
const lens = `
uniform sampler2D scene;
uniform vec2 viewport, targetSize, key2D, kicker2D;
uniform vec3 keyColor, kickerColor;
vec2 mirrored(vec2 uv){ return 1.-abs(1.-mod(uv,2.)); }
// n is the surface normal in screen space (y down); reach is in CSS pixels.
vec3 through(vec3 n, float reach, float lod){
  vec2 uv=gl_FragCoord.xy/targetSize;
  vec2 shift=n.xy*vec2(-1.,1.)*reach/viewport;
  return pow(vec3(
    textureLod(scene,mirrored(uv+shift*.955),lod).r,
    textureLod(scene,mirrored(uv+shift),lod).g,
    textureLod(scene,mirrored(uv+shift*1.05),lod).b),vec3(1./2.2));
}
vec3 halfway(vec2 toward, float height){
  return normalize(normalize(vec3(toward,height))+vec3(0.,0.,1.));
}`;

export const glassVert = `precision highp float;
in vec3 position;
in vec4 aA; // x, y, radius, tail
in vec4 aB; // seed, pane squash, wobble, opacity
uniform vec2 viewport;
out vec2 vP;
out vec4 vA, vB;
void main(){
  float r=aA.z;
  float pad=1.+1.6/max(r,.6);
  float tail=aA.w*1.9;
  vec2 lo=vec2(-pad,-(pad+tail)), hi=vec2(pad);
  vec2 p=mix(lo,hi,position.xy*.5+.5);
  vP=p; vA=aA; vB=aB;
  vec2 shape=vec2(aB.y*(1.+.17*aB.z),1.-.14*aB.z);
  gl_Position=vec4((aA.xy+p*r*shape)/viewport*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;

export const glassFrag = `precision highp float;
in vec2 vP;
in vec4 vA, vB;
out vec4 fragColor;
${lens}
float capsule(vec2 p, float r1, float r2, float h){
  p.x=abs(p.x);
  float b=(r1-r2)/h, a=sqrt(1.-b*b), k=dot(p,vec2(-b,a));
  if(k<0.)return length(p)-r1;
  if(k>a*h)return length(p-vec2(0.,h))-r2;
  return dot(p,vec2(a,b))-r1;
}
// Signed distance to the contact line, in drop radii; y grows down the pane.
float outline(vec2 p, float tail, float lumpy, float seed){
  float turn=atan(p.y,p.x);
  float head=length(p)-(1.+lumpy*(.07*sin(turn*2.+seed*40.)+.05*sin(turn*3.+seed*91.)+.026*sin(turn*5.+seed*17.)));
  if(tail<.08)return head;
  float grow=clamp(tail/.7,0.,1.);
  float r1=.52*grow, r2=.19*grow;
  float wake=capsule(vec2(p.x+.05*sin(p.y*2.3+seed*30.)*grow,-p.y),r1,r2,max(tail,r1-r2+.02));
  float k=.42;
  float h=clamp(.5+.5*(wake-head)/k,0.,1.);
  return mix(wake,head,h)-k*h*(1.-h);
}
void main(){
  float r=vA.z, tail=vA.w*1.9, seed=vB.x;
  // A contact line is never a perfect circle once the bead is big enough to sag.
  float lumpy=clamp((r-1.6)/6.,0.,1.);
  float sd=outline(vP,tail,lumpy,seed);
  float aa=1.15/max(r,.6);
  float cover=1.-smoothstep(-aa,aa*.35,sd);
  if(cover<=.004)discard;
  vec2 grad=vec2(outline(vP+vec2(.03,0.),tail,lumpy,seed),outline(vP+vec2(0.,.03),tail,lumpy,seed))-sd;
  vec2 dir=normalize(grad+vec2(1e-5));
  // The rivulet is a low ridge; the head is a cap meeting the glass at about 68 degrees.
  float along=clamp(-vP.y/max(tail,.3),0.,1.);
  float breadth=mix(1.,.34,smoothstep(.25,1.,along)*step(.08,tail));
  float dc=clamp(1.+sd/breadth,0.,1.);
  vec2 nxy=dir*dc*.93;
  nxy*=mix(mix(1.,.7,clamp((r-8.)/14.,0.,1.)),1.,dc*dc);
  vec3 n=vec3(nxy,sqrt(max(.03,1.-dot(nxy,nxy))));
  float reach=min(260.,r*10.+12.)*mix(1.,.5,1.-breadth);
  float lod=clamp(log2(reach*.5/max(r,1.))-.6,0.,6.);
  vec3 color=through(n,reach,lod);
  float rim=smoothstep(.62,1.,dc);
  color*=mix(1.08,.5,rim*rim);
  // Light gathered by the cap falls as a crescent on the side away from the key.
  vec2 away=-normalize(key2D);
  float crescent=smoothstep(.4,.88,dc)*(1.-smoothstep(.88,1.,dc))*pow(max(0.,dot(dir,away)),1.6);
  float luma=dot(color,vec3(.3,.55,.15));
  color+=keyColor*crescent*(.1+.5*luma);
  float fresnel=.02+.98*pow(1.-n.z,5.);
  color+=mix(keyColor,kickerColor,.4)*fresnel*.3;
  vec3 keyH=halfway(key2D,.62), kickH=halfway(kicker2D,.5);
  float sharp=mix(22.,260.,clamp((r-1.)/9.,0.,1.));
  color+=keyColor*pow(max(0.,dot(n,keyH)),sharp)*1.7;
  color+=kickerColor*pow(max(0.,dot(n,kickH)),sharp*.45)*.4;
  // Let dark areas show through the cap without losing rim highlights.
  float lit=max(color.r,max(color.g,color.b));
  float body=mix(.34,1.,smoothstep(.05,.42,lit));
  body=max(body,rim*rim*.85);
  body*=mix(1.,.6,smoothstep(.3,1.,along)*step(.08,tail));
  float alpha=cover*vB.w*body;
  fragColor=vec4(clamp(color,0.,1.)*alpha,alpha);
}`;
