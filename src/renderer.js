/* Minimal actual WebGL 3D renderer. No assets or dependencies required. */
(function(g){
'use strict';
const C=g.ThresholdCore;
const vert=`attribute vec3 aPos;attribute vec2 aUV;attribute float aMat;attribute float aShade;uniform mat4 uVP;varying vec3 vPos;varying vec2 vUV;varying float vMat;varying float vShade;void main(){vPos=aPos;vUV=aUV;vMat=aMat;vShade=aShade;gl_Position=uVP*vec4(aPos,1.0);}`;
const frag=`precision mediump float;varying vec3 vPos;varying vec2 vUV;varying float vMat;varying float vShade;uniform vec3 uEye;uniform vec3 uDir;uniform float uTime;uniform float uFlash;uniform float uTheme;uniform float uDanger;uniform vec3 uLamps[20];uniform int uLampCount;
float noise(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 uv=vUV;float n=noise(floor(uv*180.0));float grain=(n-.5)*.08;vec3 col=vec3(.32,.36,.36);float emissive=0.;
if(vMat<.5){float seam=step(.98,fract(uv.x))*0.18+step(.985,fract(uv.y))*0.16;col=vec3(.38,.42,.42)+grain-seam;col*=.7+.3*smoothstep(.02,.2,uv.y);if(fract(uv.y)>.38&&fract(uv.y)<.44)col=mix(col,vec3(.31,.20,.10),.7);}
else if(vMat<1.5){vec2 q=uv*vec2(3.,6.);q.x+=floor(q.y)*.5;float edge=step(.94,fract(q.x))+step(.9,fract(q.y));col=vec3(.34,.23,.18)+grain+noise(floor(q))*.07-edge*.09;}
else if(vMat<2.5){float stripe=step(.95,fract(uv.x*5.));col=vec3(.49,.43,.29)+grain-stripe*.05;col*=.6+.4*smoothstep(.03,.3,uv.y);}
else if(vMat<3.5){vec2 q=uv*2.;float grout=step(.96,fract(q.x))+step(.96,fract(q.y));col=mix(vec3(.18,.22,.23),vec3(.28,.25,.19),step(.5,uTheme))+grain-grout*.08;}
else if(vMat<4.5){float grid=step(.97,fract(uv.x))+step(.97,fract(uv.y));col=vec3(.25,.27,.25)+grain-grid*.09;}
else if(vMat<5.5){col=vec3(.71,.84,.77);emissive=.95;}
else if(vMat<6.5){col=vec3(.98,.65,.19);emissive=.38;}
else if(vMat<7.5){col=vec3(.30,.79,.54);emissive=.38;}
else if(vMat<8.5){col=vec3(.8,.76,.59);emissive=.16;}
else if(vMat<9.5){col=vec3(.065,.085,.09)+grain*.3;}
else if(vMat<10.5){col=vec3(.92,.22,.20);emissive=.85;}
else {col=vec3(.11,.17,.19)+grain; }
vec3 d=vPos-uEye;float dist=length(d),cone=dot(normalize(d),uDir);float flash=uFlash*smoothstep(.84,.99,cone)*2.0/(1.+dist*dist*.19);
float light=.095+flash;
for(int i=0;i<20;i++){if(i>=uLampCount)break;float ld=length(vPos-uLamps[i]);light+=.54/(1.+ld*ld*.65);}
float fog=exp(-dist*.095);vec3 lit=col*(light*vShade+emissive);lit=mix(vec3(.018,.026,.031),lit,fog);lit=mix(lit,lit*vec3(1.6,.6,.6),uDanger*.32);gl_FragColor=vec4(lit,1.);}
`;
function compile(gl,type,code){let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function multiply(a,b){let m=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let i=0;i<4;i++)m[c*4+r]+=a[i*4+r]*b[c*4+i];return m;}
function camera(x,y,z,dx,dy,dz,aspect){let f=[dx,dy,dz],fl=Math.hypot(...f);f=f.map(x=>x/fl);let s=[-f[2],0,f[0]],sl=Math.hypot(...s);s=s.map(x=>x/sl);let u=[s[1]*f[2]-s[2]*f[1],s[2]*f[0]-s[0]*f[2],s[0]*f[1]-s[1]*f[0]];const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),eye=[x,y,z];
let v=new Float32Array([s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,-dot(s,eye),-dot(u,eye),dot(f,eye),1]);
let a=1/Math.tan(70*Math.PI/360),n=.04,far=55;let p=new Float32Array([a/aspect,0,0,0,0,a,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]);return multiply(p,v)}
function quad(a,p,q,r,s,m,shade=1){const add=(v,u,w)=>a.push(...v,u,w,m,shade);add(p,0,0);add(q,1,0);add(r,1,1);add(p,0,0);add(r,1,1);add(s,0,1)}
function cube(a,x,y,z,w,h,d,m){let x2=x+w,y2=y+h,z2=z+d;quad(a,[x,y,z],[x2,y,z],[x2,y2,z],[x,y2,z],m,.82);quad(a,[x2,y,z2],[x,y,z2],[x,y2,z2],[x2,y2,z2],m,.82);quad(a,[x,y,z2],[x,y,z],[x,y2,z],[x,y2,z2],m,.65);quad(a,[x2,y,z],[x2,y,z2],[x2,y2,z2],[x2,y2,z],m,.65);quad(a,[x,y2,z],[x2,y2,z],[x2,y2,z2],[x,y2,z2],m,1);}
class Renderer{
constructor(canvas){this.canvas=canvas;const gl=this.gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL unavailable. Try a hardware-accelerated browser.');let p=this.program=gl.createProgram();gl.attachShader(p,compile(gl,gl.VERTEX_SHADER,vert));gl.attachShader(p,compile(gl,gl.FRAGMENT_SHADER,frag));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);this.attrib=['aPos','aUV','aMat','aShade'].map(n=>gl.getAttribLocation(p,n));this.uni={};['uVP','uEye','uDir','uTime','uFlash','uTheme','uDanger','uLamps[0]','uLampCount'].forEach(n=>this.uni[n]=gl.getUniformLocation(p,n));this.static=gl.createBuffer();this.dynamic=gl.createBuffer();gl.enable(gl.DEPTH_TEST);gl.clearColor(.018,.026,.031,1);}
load(level){let a=[],m=level.map,lamps=[];this.theme=['industrial','liminal','archive'].indexOf(level.theme);for(let y=0;y<m.length;y++)for(let x=0;x<m[y].length;x++){let t=m[y][x];if(C.SOLID.has(t))continue;let z=y,ht=1.65;quad(a,[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1],3,.8);quad(a,[x,ht,z+1],[x+1,ht,z+1],[x+1,ht,z],[x,ht,z],4,.75);const mat=(xx,yy)=>m[yy]?.[xx]==='B'?1:m[yy]?.[xx]==='Y'?2:0;
if(C.isWall(m,x,y-1))quad(a,[x,0,z],[x+1,0,z],[x+1,ht,z],[x,ht,z],mat(x,y-1),.82);
if(C.isWall(m,x,y+1))quad(a,[x+1,0,z+1],[x,0,z+1],[x,ht,z+1],[x+1,ht,z+1],mat(x,y+1),.82);
if(C.isWall(m,x-1,y))quad(a,[x,0,z+1],[x,0,z],[x,ht,z],[x,ht,z+1],mat(x-1,y),.68);
if(C.isWall(m,x+1,y))quad(a,[x+1,0,z],[x+1,0,z+1],[x+1,ht,z+1],[x+1,ht,z],mat(x+1,y),.68);
if(t==='L'||t==='S'||t==='X'||(x*13+y*7)%17===0){quad(a,[x+.16,ht-.008,z+.33],[x+.84,ht-.008,z+.33],[x+.84,ht-.008,z+.67],[x+.16,ht-.008,z+.67],5,1);lamps.push([x+.5,1.62,z+.5]);}
if(t==='X'){cube(a,x+.16,.03,z+.42,.68,1.35,.14,11);cube(a,x+.24,1.19,z+.4,.52,.12,.04,7)}
}
let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.static);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);this.count=a.length/7;this.lamps=lamps;}
bind(buffer){let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,buffer);let sizes=[3,2,1,1],offset=[0,12,20,24];this.attrib.forEach((v,i)=>{if(v>=0){gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,sizes[i],gl.FLOAT,false,28,offset[i]);}})}
draw(player,objects,time,danger){const gl=this.gl,c=this.canvas,dpr=Math.min(1.7,window.devicePixelRatio||1),w=Math.max(1,Math.floor(c.clientWidth*dpr)),h=Math.max(1,Math.floor(c.clientHeight*dpr));if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);let pitch=player.pitch||0,dir=[Math.cos(player.yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(player.yaw)*Math.cos(pitch)],eye=[player.x,.92+(player.bob||0),player.y];gl.uniformMatrix4fv(this.uni.uVP,false,camera(...eye,...dir,w/h));gl.uniform3fv(this.uni.uEye,eye);gl.uniform3fv(this.uni.uDir,dir);gl.uniform1f(this.uni.uTime,time);gl.uniform1f(this.uni.uFlash,player.flash?1:0);gl.uniform1f(this.uni.uTheme,this.theme);gl.uniform1f(this.uni.uDanger,danger?1:0);let lights=this.lamps.slice().sort((a,b)=>Math.hypot(a[0]-player.x,a[2]-player.y)-Math.hypot(b[0]-player.x,b[2]-player.y)).slice(0,20);gl.uniform1i(this.uni.uLampCount,lights.length);if(lights.length)gl.uniform3fv(this.uni['uLamps[0]'],new Float32Array(lights.flat()));this.bind(this.static);gl.drawArrays(gl.TRIANGLES,0,this.count);
let a=[];for(let o of objects){if(o.kind==='F'){const yy=.32+Math.sin(time*2+o.x)*.05;cube(a,o.x-.10,yy,o.y-.10,.20,.25,.20,6);cube(a,o.x-.035,yy+.25,o.y-.035,.07,.05,.07,5);}
else if(o.kind==='N'){cube(a,o.x-.17,.34,o.y-.13,.34,.035,.26,8);cube(a,o.x-.12,.37,o.y-.09,.24,.015,.18,11);}
else if(o.kind==='E'){let x=o.x,y=o.y,bob=Math.sin(time*5)*.025;cube(a,x-.13,.2+bob,y-.11,.26,.86,.22,9);cube(a,x-.11,1.05+bob,y-.10,.22,.25,.20,9);cube(a,x-.11,1.19+bob,y-.105,.22,.027,.21,10);cube(a,x-.25,.38+bob,y-.07,.095,.69,.14,9);cube(a,x+.155,.38+bob,y-.07,.095,.69,.14,9);cube(a,x-.12,0,y-.08,.09,.36,.16,9);cube(a,x+.03,0,y-.08,.09,.36,.16,9);}
}
gl.bindBuffer(gl.ARRAY_BUFFER,this.dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);this.bind(this.dynamic);gl.drawArrays(gl.TRIANGLES,0,a.length/7);}
}

// Canvas raycaster for systems where WebGL cannot be initialized.
class SoftwareRenderer {
constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('No compatible graphics context.');this.buffer=document.createElement('canvas');this.bctx=this.buffer.getContext('2d',{alpha:false});this.textures={};for(const [tile,base] of Object.entries({'#':[89,102,106],B:[103,66,53],Y:[139,125,82]})){let cv=document.createElement('canvas');cv.width=cv.height=128;let ctx=cv.getContext('2d'),im=ctx.createImageData(128,128),rng=C.random(tile);for(let y=0;y<128;y++)for(let x=0;x<128;x++){let n=(rng()-.5)*23,edge=tile==='B'?(y%20<2||(x+(Math.floor(y/20)%2)*32)%64<2):tile==='Y'?(x%26<2):x%64<2||y%127<2;let stripe=tile==='#'&&y>76&&y<82;let i=(y*128+x)*4;for(let c=0;c<3;c++)im.data[i+c]=(stripe?[113,91,46][c]:base[c])+n-(edge?24:0)-(y>115?18:0);im.data[i+3]=255;}ctx.putImageData(im,0,0);this.textures[tile]=cv;}}
load(level){this.level=level;this.map=level.map;this.lamps=['L','S','X'].flatMap(t=>C.points(this.map,t));}
ray(px,py,dx,dy){let x=Math.floor(px),y=Math.floor(py),ddx=Math.abs(1/(dx||1e-8)),ddy=Math.abs(1/(dy||1e-8)),sx=dx<0?-1:1,sy=dy<0?-1:1,sideX=(dx<0?px-x:x+1-px)*ddx,sideY=(dy<0?py-y:y+1-py)*ddy,side=0,d=.05;for(let i=0;i<100;i++){if(sideX<sideY){d=sideX;sideX+=ddx;x+=sx;side=0}else{d=sideY;sideY+=ddy;y+=sy;side=1}if(C.isWall(this.map,x,y)||d>40)break}let u=side?px+d*dx:py+d*dy;u-=Math.floor(u);return{d:Math.max(.035,d),side,u,tile:this.map[y]?.[x]||'#',x,y}}
draw(p,objects,time,danger){
let c=this.canvas,ctx=this.ctx,w=Math.max(1,Math.floor(c.clientWidth)),h=Math.max(1,Math.floor(c.clientHeight));if(c.width!==w||c.height!==h){c.width=w;c.height=h}
const rw=Math.min(w,760),rh=Math.max(1,Math.round(h*rw/w)),b=this.buffer,bx=this.bctx;if(b.width!==rw||b.height!==rh){b.width=rw;b.height=rh}
let horizon=rh*(.5+(p.pitch||0)*.75),focal=rw*.68,eye=.92+(p.bob||0),m=this.map;
bx.fillStyle='#10191f';bx.fillRect(0,0,rw,rh);let grd=bx.createLinearGradient(0,0,0,Math.max(1,horizon));grd.addColorStop(0,'#384247');grd.addColorStop(1,'#11191d');bx.fillStyle=grd;bx.fillRect(0,0,rw,Math.max(0,horizon));grd=bx.createLinearGradient(0,Math.min(rh,horizon),0,rh);grd.addColorStop(0,'#10181d');grd.addColorStop(1,'#424e50');bx.fillStyle=grd;bx.fillRect(0,Math.max(0,horizon),rw,rh);
let dx=Math.cos(p.yaw),dy=Math.sin(p.yaw),rightX=-dy,rightY=dx;
// Perspective floor and ceiling panels. Pixel blocks keep the CPU fallback responsive.
const floorTex=(ceiling)=>{let lo=ceiling?0:Math.max(0,Math.ceil(horizon)+1),hi=ceiling?Math.min(rh,Math.floor(horizon)-1):rh,step=4;for(let sy=lo;sy<hi;sy+=step){let d=(ceiling?1.65-eye:eye)*focal/Math.max(1,Math.abs(sy-horizon));if(d>24)continue;let shade=Math.max(.16,1/(1+d*.21));for(let sx=0;sx<rw;sx+=step){let offset=(sx-rw/2)/focal,wx=p.x+d*(dx+rightX*offset),wy=p.y+d*(dy+rightY*offset),tx=Math.floor(wx),ty=Math.floor(wy),u=wx-tx,v=wy-ty;let tile=m[ty]?.[tx],panel=u<.025||v<.025||u>.975||v>.975;let light=ceiling&&(tile==='L'||tile==='S'||tile==='X'||(tx*13+ty*7)%17===0)&&u>.16&&u<.84&&v>.33&&v<.67;let boost=p.flash?Math.max(0,1-Math.abs(offset)*1.65)*.28:0;let q=(panel?.55:1)*(shade+boost);let base=ceiling?[78,88,87]:this.level.theme==='liminal'?[80,72,49]:[57,69,72];bx.fillStyle=light?'rgb(181,215,207)':'rgb('+base.map(z=>Math.min(255,Math.floor(z*q))).join(',')+')';bx.fillRect(sx,sy,step,step)}}};floorTex(true);floorTex(false);
const depths=new Float32Array(rw);for(let sx=0;sx<rw;sx+=2){let offset=(sx-rw/2)/focal,ray=this.ray(p.x,p.y,dx+rightX*offset,dy+rightY*offset),d=ray.d;depths[sx]=depths[Math.min(sx+1,rw-1)]=d;let top=horizon-(1.65-eye)*focal/d,bot=horizon+eye*focal/d,th=bot-top,texture=this.textures[ray.tile]||this.textures['#'];bx.drawImage(texture,Math.min(126,Math.floor(ray.u*128)),0,2,128,sx,top,2.2,th);let ambient=.25+.58/(1+d*.27)+(p.flash?.4*Math.max(0,1-Math.abs(offset)*1.65)/(1+d*.1):0);if(ray.side)ambient*=.86;bx.fillStyle='rgba(5,13,18,'+Math.max(0,1-ambient)+')';bx.fillRect(sx,top,2.2,th);}
let list=[...objects,...C.points(m,'X').map(q=>({kind:'X',x:q.x+.5,y:q.y+.5}))].map(o=>{let ox=o.x-p.x,oy=o.y-p.y;return{o,z:ox*dx+oy*dy,side:ox*rightX+oy*rightY}}).filter(o=>o.z>.12).sort((a,b)=>b.z-a.z);
for(let {o,z,side}of list){let center=rw/2+side*focal/z,size=focal/z,sw=o.kind==='E'?.46:o.kind==='X'?.66:.24,hh=o.kind==='E'?1.33:o.kind==='X'?1.35:o.kind==='N'?.14:.27,base=o.kind==='F'?.3+Math.sin(time*2+o.x)*.05:o.kind==='N'?.33:.02,top=horizon+(eye-base-hh)*size,left=center-sw*size/2,width=sw*size,height=hh*size;if(left>rw||left+width<0)continue;
for(let sx=Math.max(0,Math.floor(left));sx<Math.min(rw,left+width);sx++){if(depths[sx]<z-.03)continue;let u=(sx-left)/width;const shade=Math.max(.35,1/(1+z*.1));if(o.kind==='E'){if(u>.28&&u<.72){bx.fillStyle='#11171a';bx.fillRect(sx,top,1,height*.93);bx.fillStyle='#e55d5b';bx.fillRect(sx,top+height*.15,1,Math.max(1,height*.02));}if(u>.05&&u<.95){bx.fillStyle='#192124';bx.fillRect(sx,top+height*.26,1,height*.48)}if(u<.34||u>.66){bx.fillStyle='#11191c';bx.fillRect(sx,top+height*.47,1,height*.38);}}
else if(o.kind==='X'){bx.fillStyle='rgb('+[38,83,64].map(v=>Math.floor(v*shade)).join(',')+')';bx.fillRect(sx,top,1,height);bx.fillStyle='#78e3a0';bx.fillRect(sx,top+height*.05,1,Math.max(1,height*.045));}
else{bx.fillStyle=o.kind==='F'?'#e5b95f':'#dad1b0';bx.fillRect(sx,top,1,height);bx.fillStyle=o.kind==='F'?'#ffe6a3':'#636559';bx.fillRect(sx,top+height*.18,1,height*.13);}}}
if(danger){bx.fillStyle='#d6351b14';bx.fillRect(0,0,rw,rh)}ctx.imageSmoothingEnabled=true;ctx.drawImage(b,0,0,w,h);
}}
g.ThresholdRenderer=function(canvas){try{return new Renderer(canvas)}catch(e){return new SoftwareRenderer(canvas)}};

})(window);
