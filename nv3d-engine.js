
/* ===== v1.7.76 NOVAMON 3D real (WebGL propio, sin dependencias) =====
   Mundo tercera persona sobre el mismo mapa 64x44, guardado y contenido
   v1.7.75 intactos. Si WebGL falla o el jugador elige 2.5D, se usa el
   render anterior sin perder progreso. Interiores/batalla siguen 2.5D. */
var nv3dMode="3d";
try{nv3dMode=localStorage.getItem("novaNovamon3dMode")||"3d";}catch(e){}
if(nv3dMode!=="3d"&&nv3dMode!=="2d")nv3dMode="3d";
var nv3d={gl:null,prog:null,ok:null,tried:false,cam:null,yaw:0,pitch:0,
 staticKey:"",staticBuf:null,staticCount:0,transBuf:null,transCount:0,
 dynBuf:null,pointBuf:null,mvp:null,fallbackToast:false,lastT:0};
function nv3dLabel(){return nvT(nv3dMode==="3d"?"nv3dOn":"nv3dOff");}
function nv3dToggle(){
 nv3dMode=nv3dMode==="3d"?"2d":"3d";
 try{localStorage.setItem("novaNovamon3dMode",nv3dMode);}catch(e){}
 if(nv3dMode==="3d"){nv3d.ok=null;nv3d.tried=false;nv3d.fallbackToast=false;
  nvToast("🧊 3D · "+nvT("nv3dHint"));}
 else nvToast("🗺️ 2.5D");
 nvRender();
}
function nv3dCanvas(){return document.getElementById("nvCanvas3d");}
function nv3dActive(){return nv3dMode==="3d"&&nv3d.ok!==false;}
function nv3dHide(){var c=nv3dCanvas();if(c)c.style.display="none";}

/* --- color / hash determinista --- */
var nv3dColCache={};
function nv3dCol(hex,alpha,shade){
 var key=hex+"|"+(alpha==null?1:alpha)+"|"+(shade||1);
 if(nv3dColCache[key])return nv3dColCache[key];
 var h=String(hex||"#888888").replace("#","");
 if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
 var n=parseInt(h,16)||0x888888,s=shade||1;
 var c=[Math.min(1,((n>>16)&255)/255*s),Math.min(1,((n>>8)&255)/255*s),
  Math.min(1,(n&255)/255*s),alpha==null?1:alpha];
 nv3dColCache[key]=c;return c;
}
function nv3dHash(x,y,i){var v=Math.sin(x*127.1+y*311.7+(i||0)*74.7)*43758.5453;
 return v-Math.floor(v);}

/* --- constructor de geometría (pos/normal/color/kind) --- */
function nv3dBuilder(){return {p:[],n:[],c:[],k:[],
 tri:function(a,b,c,col,kind){
  var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
  var vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  var nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  var l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=l;ny/=l;nz/=l;
  var pts=[a,b,c];
  for(var i=0;i<3;i++){this.p.push(pts[i][0],pts[i][1],pts[i][2]);
   this.n.push(nx,ny,nz);this.c.push(col[0],col[1],col[2],col[3]);
   this.k.push(kind||0);}
 },
 quad:function(a,b,c,d,col,kind){this.tri(a,b,c,col,kind);this.tri(a,c,d,col,kind);},
 ground:function(x,z,col,kind,y){y=y||0;
  this.quad([x,y,z],[x,y,z+1],[x+1,y,z+1],[x+1,y,z],col,kind);},
 disc:function(cx,cy,cz,r,col,kind,seg,squash){
  seg=seg||10;squash=squash||1;
  for(var i=0;i<seg;i++){var a1=i/seg*Math.PI*2,a2=(i+1)/seg*Math.PI*2;
   this.tri([cx,cy,cz],
    [cx+Math.cos(a1)*r,cy,cz+Math.sin(a1)*r*squash],
    [cx+Math.cos(a2)*r,cy,cz+Math.sin(a2)*r*squash],col,kind);}
 },
 box:function(cx,cy,cz,sx,sy,sz,col,kind,ry){
  var hx=sx/2,hy=sy/2,hz=sz/2,cos=Math.cos(ry||0),sin=Math.sin(ry||0);
  function P(x,y,z){return [cx+x*cos+z*sin,cy+y,cz-x*sin+z*cos];}
  var a=P(-hx,-hy,-hz),b=P(hx,-hy,-hz),c=P(hx,-hy,hz),d=P(-hx,-hy,hz);
  var e=P(-hx,hy,-hz),f=P(hx,hy,-hz),g=P(hx,hy,hz),h=P(-hx,hy,hz);
  this.quad(d,c,b,a,col,kind);this.quad(e,f,g,h,col,kind);
  this.quad(a,b,f,e,col,kind);this.quad(c,d,h,g,col,kind);
  this.quad(b,c,g,f,col,kind);this.quad(d,a,e,h,col,kind);
 },
 prism:function(cx,cy,cz,sx,sy,sz,col,kind){ /* techo a dos aguas, cumbrera en X */
  var hx=sx/2,hz=sz/2;
  var a=[cx-hx,cy,cz-hz],b=[cx+hx,cy,cz-hz],c=[cx+hx,cy,cz+hz],d=[cx-hx,cy,cz+hz];
  var e=[cx-hx,cy+sy,cz],f=[cx+hx,cy+sy,cz];
  this.quad(a,b,f,e,col,kind);this.quad(c,d,e,f,col,kind);
  this.tri(d,c,f,col,kind);this.tri(d,f,e,col,kind);
  this.tri(b,a,e,col,kind);this.tri(b,e,f,col,kind);
 },
 cone:function(cx,cy,cz,r,h,col,kind,seg){
  seg=seg||8;
  for(var i=0;i<seg;i++){var a1=i/seg*Math.PI*2,a2=(i+1)/seg*Math.PI*2;
   this.tri([cx+Math.cos(a1)*r,cy,cz+Math.sin(a1)*r],
    [cx+Math.cos(a2)*r,cy,cz+Math.sin(a2)*r],[cx,cy+h,cz],col,kind);}
 },
 cyl:function(cx,cy,cz,r,h,col,kind,seg){
  seg=seg||8;
  for(var i=0;i<seg;i++){var a1=i/seg*Math.PI*2,a2=(i+1)/seg*Math.PI*2;
   var x1=cx+Math.cos(a1)*r,z1=cz+Math.sin(a1)*r;
   var x2=cx+Math.cos(a2)*r,z2=cz+Math.sin(a2)*r;
   this.quad([x1,cy,z1],[x2,cy,z2],[x2,cy+h,z2],[x1,cy+h,z1],col,kind);}
  this.disc(cx,cy+h,cz,r,col,kind,seg);
 },
 sphere:function(cx,cy,cz,r,col,kind,seg,sy){
  seg=seg||8;var rings=Math.max(3,Math.round(seg*0.66));sy=sy||1;
  function P(th,ph){return [cx+Math.cos(ph)*Math.cos(th)*r,
   cy+Math.sin(ph)*r*sy,cz+Math.cos(ph)*Math.sin(th)*r];}
  for(var j=0;j<rings;j++){
   var ph1=-Math.PI/2+j/rings*Math.PI,ph2=-Math.PI/2+(j+1)/rings*Math.PI;
   for(var i=0;i<seg;i++){var th1=i/seg*Math.PI*2,th2=(i+1)/seg*Math.PI*2;
    this.quad(P(th1,ph1),P(th2,ph1),P(th2,ph2),P(th1,ph2),col,kind);}}
 },
 octa:function(cx,cy,cz,r,h,col,kind,ry){
  var cos=Math.cos(ry||0),sin=Math.sin(ry||0);
  function P(x,y,z){return [cx+x*cos+z*sin,cy+y,cz-x*sin+z*cos];}
  var top=P(0,h,0),bot=P(0,-h,0);
  var pts=[P(r,0,0),P(0,0,r),P(-r,0,0),P(0,0,-r)];
  for(var i=0;i<4;i++){var a=pts[i],b=pts[(i+1)%4];
   this.tri(a,b,top,col,kind);this.tri(b,a,bot,col,kind);}
 }
};}

/* --- shaders --- */
function nv3dInit(){
 if(nv3d.tried)return nv3d.ok;
 nv3d.tried=true;
 try{
  var cv=nv3dCanvas();if(!cv)throw new Error("no canvas");
  var gl=cv.getContext("webgl",{antialias:true,alpha:false})||
         cv.getContext("experimental-webgl",{antialias:true,alpha:false});
  if(!gl)throw new Error("no webgl");
  var vs="attribute vec3 aPos;attribute vec3 aNor;attribute vec4 aCol;attribute float aKind;"+
   "uniform mat4 uMVP;uniform float uTime;uniform vec3 uCam;"+
   "varying vec4 vCol;varying vec3 vNor;varying float vKind;varying float vFog;"+
   "void main(){vec3 p=aPos;"+
   "if(aKind>0.5&&aKind<1.5){p.y+=sin(uTime*2.2+p.x*1.4+p.z*1.1)*0.035;}"+
   "if(aKind>3.5){gl_PointSize=5.0;}"+
   "vCol=aCol;vNor=aNor;vKind=aKind;"+
   "vFog=clamp((distance(p,uCam)-16.0)/46.0,0.0,1.0);"+
   "gl_Position=uMVP*vec4(p,1.0);}";
  var fs="precision mediump float;"+
   "varying vec4 vCol;varying vec3 vNor;varying float vKind;varying float vFog;"+
   "uniform vec3 uSun;uniform vec3 uAmb;uniform vec3 uFog;"+
   "void main(){vec3 col=vCol.rgb;"+
   "if(vKind>3.5){vec2 d=gl_PointCoord-vec2(0.5);if(dot(d,d)>0.25)discard;}"+
   "if(vKind<1.5||vKind>2.5){float dif=max(dot(normalize(vNor),normalize(uSun)),0.0);"+
   "col*=uAmb+vec3(0.62)*dif;}"+
   "col=mix(col,uFog,vFog*0.82);"+
   "gl_FragColor=vec4(col,vCol.a);}";
  function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);
   gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))
    throw new Error(gl.getShaderInfoLog(s)||"shader");
   return s;}
  var prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error("link");
  nv3d.gl=gl;nv3d.prog=prog;
  nv3d.loc={pos:gl.getAttribLocation(prog,"aPos"),
   nor:gl.getAttribLocation(prog,"aNor"),
   col:gl.getAttribLocation(prog,"aCol"),
   kind:gl.getAttribLocation(prog,"aKind"),
   mvp:gl.getUniformLocation(prog,"uMVP"),
   time:gl.getUniformLocation(prog,"uTime"),
   cam:gl.getUniformLocation(prog,"uCam"),
   sun:gl.getUniformLocation(prog,"uSun"),
   amb:gl.getUniformLocation(prog,"uAmb"),
   fog:gl.getUniformLocation(prog,"uFog")};
  nv3d.dynBuf=gl.createBuffer();nv3d.pointBuf=gl.createBuffer();
  cv.addEventListener("webglcontextlost",function(e){e.preventDefault();
   nv3d.ok=false;nv3dHide();
   if(!nv3d.fallbackToast){nv3d.fallbackToast=true;nvToast(nvT("nv3dFallback"));}});
  nv3d.ok=true;
 }catch(e){nv3d.ok=false;
  if(!nv3d.fallbackToast){nv3d.fallbackToast=true;
   try{nvToast(nvT("nv3dFallback"));}catch(e2){}}}
 return nv3d.ok;
}
function nv3dUpload(builder,dynamic){
 var gl=nv3d.gl,count=builder.p.length/3;
 var data=new Float32Array(count*11);
 for(var i=0;i<count;i++){
  data[i*11]=builder.p[i*3];data[i*11+1]=builder.p[i*3+1];data[i*11+2]=builder.p[i*3+2];
  data[i*11+3]=builder.n[i*3];data[i*11+4]=builder.n[i*3+1];data[i*11+5]=builder.n[i*3+2];
  data[i*11+6]=builder.c[i*4];data[i*11+7]=builder.c[i*4+1];
  data[i*11+8]=builder.c[i*4+2];data[i*11+9]=builder.c[i*4+3];
  data[i*11+10]=builder.k[i];}
 var buf=dynamic||gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);
 gl.bufferData(gl.ARRAY_BUFFER,data,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
 return {buf:buf,count:count};
}
function nv3dDrawBuf(item,mode){
 if(!item||!item.count)return;
 var gl=nv3d.gl,L=nv3d.loc;
 gl.bindBuffer(gl.ARRAY_BUFFER,item.buf);
 gl.enableVertexAttribArray(L.pos);gl.enableVertexAttribArray(L.nor);
 gl.enableVertexAttribArray(L.col);gl.enableVertexAttribArray(L.kind);
 var S=11*4;
 gl.vertexAttribPointer(L.pos,3,gl.FLOAT,false,S,0);
 gl.vertexAttribPointer(L.nor,3,gl.FLOAT,false,S,12);
 gl.vertexAttribPointer(L.col,4,gl.FLOAT,false,S,24);
 gl.vertexAttribPointer(L.kind,1,gl.FLOAT,false,S,40);
 gl.drawArrays(mode||gl.TRIANGLES,0,item.count);
}

/* --- matrices --- */
function nv3dPersp(fov,asp,near,far){
 var f=1/Math.tan(fov/2),nf=1/(near-far);
 return [f/asp,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0];
}
function nv3dLook(eye,at){
 var zx=eye[0]-at[0],zy=eye[1]-at[1],zz=eye[2]-at[2];
 var l=Math.sqrt(zx*zx+zy*zy+zz*zz)||1;zx/=l;zy/=l;zz/=l;
 var xx=zz,xy=0,xz=-zx; /* up (0,1,0) x z */
 l=Math.sqrt(xx*xx+xy*xy+xz*xz)||1;xx/=l;xy/=l;xz/=l;
 var yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
 return [xx,yx,zx,0, xy,yy,zy,0, xz,yz,zz,0,
  -(xx*eye[0]+xy*eye[1]+xz*eye[2]),
  -(yx*eye[0]+yy*eye[1]+yz*eye[2]),
  -(zx*eye[0]+zy*eye[1]+zz*eye[2]),1];
}
function nv3dMul(a,b){
 var o=new Array(16);
 for(var c=0;c<4;c++)for(var r=0;r<4;r++){
  o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];}
 return o;
}
function nv3dProject(x,y,z,W,H){
 var m=nv3d.mvp;if(!m)return null;
 var cx=m[0]*x+m[4]*y+m[8]*z+m[12];
 var cy=m[1]*x+m[5]*y+m[9]*z+m[13];
 var cw=m[3]*x+m[7]*y+m[11]*z+m[15];
 if(cw<=0.1)return null;
 return [(cx/cw*0.5+0.5)*W,(0.5-cy/cw*0.5)*H,cw];
}

/* --- props estáticos por bioma --- */
function nv3dTree(B,T,x,z,reg,lvl,seed){
 var pal=reg.pal,b=reg.biome,cx=x+0.5,cz=z+0.5;
 var s=0.85+nv3dHash(x,z,seed)*0.45;
 T.disc(cx,0.02,cz,0.52*s,nv3dCol("#000000",0.26),0,10,0.72);
 if(b==="desert"){ /* cactus */
  var g=nv3dCol("#2e7d32");
  B.cyl(cx,0,cz,0.20*s,1.7*s,g,0,7);
  B.sphere(cx,1.7*s,cz,0.20*s,g,0,7);
  B.cyl(cx+0.42*s,0.75*s,cz,0.12*s,0.75*s,g,0,6);
  B.box(cx+0.24*s,0.78*s,cz,0.42*s,0.18*s,0.18*s,g);
  B.sphere(cx,1.98*s,cz,0.11*s,nv3dCol("#ff8a80"),2,6);
  return;}
 if(b==="under"||b==="origin"){ /* cristal Prisma */
  B.octa(cx,1.05*s,cz,0.42*s,1.15*s,nv3dCol(pal.tree),2,nv3dHash(x,z,3)*3);
  B.octa(cx+0.38*s,0.55*s,cz+0.2*s,0.24*s,0.62*s,nv3dCol(pal.accent),2,1);
  B.octa(cx-0.36*s,0.42*s,cz-0.15*s,0.18*s,0.48*s,nv3dCol(pal.tree2),2,2);
  return;}
 if(b==="coast"||b==="islands"){ /* palmera */
  var lean=(nv3dHash(x,z,5)-0.5)*0.5;
  for(var i=0;i<4;i++)
   B.cyl(cx+lean*i*0.22, i*0.55*s, cz, 0.13*s,0.6*s,nv3dCol("#8d6e63"),0,6);
  var tx=cx+lean*0.85,ty=2.25*s;
  for(var f=0;f<6;f++){var a=f/6*Math.PI*2;
   B.box(tx+Math.cos(a)*0.62*s,ty-Math.abs(Math.sin(a))*0.08,cz+Math.sin(a)*0.62*s,
    1.35*s,0.07,0.34*s,nv3dCol(f%2?pal.tree2:pal.tree),0,-a);}
  B.sphere(tx,ty-0.18*s,cz,0.17*s,nv3dCol("#6d4c41"),0,6);
  return;}
 /* tronco + copa (pino en nieve) */
 B.cyl(cx,0,cz,0.14*s,0.85*s,nv3dCol("#6d4c41"),0,6);
 if(b==="snow"){
  B.cone(cx,0.65*s,cz,0.78*s,1.25*s,nv3dCol(pal.tree),0,lvl===0?6:8);
  B.cone(cx,1.45*s,cz,0.58*s,1.1*s,nv3dCol(pal.tree2),0,lvl===0?6:8);
  B.cone(cx,2.15*s,cz,0.36*s,0.85*s,nv3dCol("#ffffff"),0,lvl===0?6:8);
 }else{
  var seg=lvl===0?5:lvl===1?6:7;
  B.sphere(cx,1.55*s,cz,0.82*s,nv3dCol(pal.tree),0,seg,0.92);
  B.sphere(cx-0.48*s,1.18*s,cz+0.18*s,0.55*s,nv3dCol(pal.tree2),0,seg,0.9);
  if(lvl===2)B.sphere(cx+0.48*s,1.25*s,cz-0.12*s,0.58*s,nv3dCol(pal.tree2),0,seg,0.9);
  if(b==="jungle"||b==="valley"){
   B.sphere(cx-0.3*s,1.7*s,cz+0.62*s,0.11*s,nv3dCol("#ef5350"),2,6);
   B.sphere(cx+0.38*s,1.35*s,cz+0.55*s,0.11*s,nv3dCol("#ef5350"),2,6);
   B.sphere(cx+0.05*s,2.05*s,cz+0.5*s,0.11*s,nv3dCol("#ffd54f"),2,6);}
 }
}
function nv3dHouse(B,T,h,reg,lvl){
 var pal=reg.pal,x=h.x,z=h.y,w=h.w,d=h.h;
 T.disc(x+w/2,0.02,z+d/2,Math.max(w,d)*0.62,nv3dCol("#000000",0.24),0,12,0.62);
 B.box(x+w/2,0.12,z+d/2,w+0.25,0.24,d+0.25,nv3dCol("#9e9a8f"));
 B.box(x+w/2,1.15,z+d/2,w-0.25,1.85,d-0.35,nv3dCol(pal.wall));
 B.prism(x+w/2,2.05,z+d/2,w+0.55,1.02,d+0.55,nv3dCol(pal.roof));
 B.box(x+w/2,2.02,z+d-0.12,w+0.6,0.16,0.22,nv3dCol(pal.roof,1,0.68));
 B.box(x+w/2,3.1,z+d/2,w+0.62,0.14,0.3,nv3dCol(pal.roof,1,0.72));
 /* puerta sur + ventanas con luz */
 var dx=h.doorX+0.5,front=z+d-0.16;
 B.box(dx,0.82,front,0.72,1.55,0.1,nv3dCol("#6d4c41"));
 B.sphere(dx+0.22,0.85,front+0.08,0.07,nv3dCol("#ffd54f"),2,6);
 [x+0.75,x+w-0.75].forEach(function(wx){
  B.box(wx,1.35,front,0.72,0.72,0.09,nv3dCol("#fff8e1"));
  B.box(wx,1.35,front+0.03,0.56,0.56,0.06,
   nv3dCol(nvIsNight()?"#ffe082":"#81d4fa"),2);});
 /* chimenea, porche, macetas */
 B.box(x+w-0.75,2.85,z+0.75,0.42,1.15,0.42,nv3dCol("#8d6e63"));
 B.box(dx,1.78,front+0.42,1.5,0.1,0.95,nv3dCol(pal.roof,1,0.85));
 [-0.62,0.62].forEach(function(o){
  B.cyl(dx+o,0,front+0.78,0.07,1.78,nv3dCol("#6d4c41"),0,6);});
 B.cyl(x+0.55,0,front+0.45,0.24,0.4,nv3dCol("#bf360c"),0,7);
 B.sphere(x+0.55,0.55,front+0.45,0.3,nv3dCol(pal.tree2),0,7);
 B.sphere(x+0.55,0.78,front+0.62,0.1,nv3dCol("#f48fb1"),2,6);
 if(lvl===2){ /* humo suave */
  for(var i=0;i<3;i++)
   T.sphere(x+w-0.75+i*0.14,3.75+i*0.4,z+0.75,0.14+i*0.07,
    nv3dCol("#ffffff",0.26),0,6);}
}
function nv3dBuildStatic(reg,lvl){
 var map=nvGenMap(reg),pal=reg.pal,b=reg.biome;
 var B=nv3dBuilder(),T=nv3dBuilder();
 var x,y,c;
 for(y=0;y<NV_H;y++)for(x=0;x<NV_W;x++){
  c=map.tiles[y][x];
  var shade=0.92+nv3dHash(x,y,1)*0.16;
  if(c==="~"){
   B.ground(x,y,nv3dCol(pal.g2,1,0.75),0,-0.22);
   T.ground(x,y,nv3dCol(pal.water,0.82),1,-0.06);
  }else if(c==="="){
   B.ground(x,y,nv3dCol(pal.path,1,shade));
   if(nv3dHash(x,y,2)>0.55)
    B.disc(x+0.3+nv3dHash(x,y,3)*0.4,0.015,y+0.3+nv3dHash(x,y,4)*0.4,
     0.13,nv3dCol("#bcaaa4",1,0.9),0,7,0.7);
  }else if(c==="R"){
   B.ground(x,y,nv3dCol(b==="origin"?"#2c3560":"#9e9a8f",1,shade));
   B.box(x+0.5,0.05,y+0.5,0.92,0.1,0.92,nv3dCol("#b8b2a4",1,shade));
  }else{
   B.ground(x,y,nv3dCol((x+y)%2?pal.g1:pal.g2,1,shade));
   if(c==="g"){
    B.ground(x,y,nv3dCol(pal.grass,1,0.92),0,0.012);
    var blades=lvl===0?2:lvl===1?3:4;
    for(var i=0;i<blades;i++){
     var gx=x+0.15+nv3dHash(x,y,10+i)*0.7,gz=y+0.15+nv3dHash(x,y,20+i)*0.7;
     B.cone(gx,0,gz,0.09,0.42+nv3dHash(x,y,30+i)*0.3,
      nv3dCol(pal.grass,1,0.85+nv3dHash(x,y,40+i)*0.35),0,4);}
   }
   if(c==="f"){
    var cols=["#ff8a80","#ffd54f","#f48fb1","#ffffff"];
    for(var f=0;f<(lvl===0?2:4);f++){
     var fx=x+0.25+nv3dHash(x,y,50+f)*0.5,fz=y+0.25+nv3dHash(x,y,60+f)*0.5;
     B.cyl(fx,0,fz,0.025,0.3,nv3dCol(pal.grass),0,4);
     B.sphere(fx,0.36,fz,0.1,nv3dCol(cols[(x+y+f)%4]),2,6);}
   }
   if(lvl===2&&c==="."&&nv3dHash(x,y,70)>0.86) /* piedritas/hierba decorativa */
    B.cone(x+0.5,0,y+0.5,0.16,0.3,nv3dCol(pal.grass,1,1.05),0,5);
  }
 }
 /* montañas/cristales del borde + fondo lejano */
 var ring=[];
 for(x=-6;x<NV_W+6;x+=4){ring.push([x,-5]);ring.push([x,NV_H+4]);}
 for(y=-2;y<NV_H+2;y+=4){ring.push([-5,y]);ring.push([NV_W+4,y]);}
 ring.forEach(function(p,i){
  var hgt=4.5+nv3dHash(p[0],p[1],i)*4.5;
  if(b==="under"||b==="origin")
   B.octa(p[0]+0.5,hgt*0.45,p[1]+0.5,1.7,hgt*0.55,
    nv3dCol(i%2?pal.tree:pal.tree2),2,i);
  else{
   B.cone(p[0]+0.5,-0.2,p[1]+0.5,3.1,hgt,
    nv3dCol(b==="desert"?"#d9a05b":b==="snow"?"#b0bec5":pal.tree,1,0.8),0,7);
   if(b==="snow")
    B.cone(p[0]+0.5,hgt*0.62,p[1]+0.5,1.25,hgt*0.4,nv3dCol("#ffffff"),0,7);}
 });
 /* casas */
 map.houses.forEach(function(h){nv3dHouse(B,T,h,reg,lvl);});
 /* tiles con volumen */
 for(y=0;y<NV_H;y++)for(x=0;x<NV_W;x++){
  c=map.tiles[y][x];var cx=x+0.5,cz=y+0.5;
  if(c==="T"){
   if(x===0||y===0||x===NV_W-1||y===NV_H-1){
    if(b==="under"||b==="origin")B.octa(cx,1.1,cz,0.45,1.25,nv3dCol(pal.tree),2,x+y);
    else if(b==="desert")B.cyl(cx,0,cz,0.22,1.8,nv3dCol("#2e7d32"),0,6);
    else{B.cyl(cx,0,cz,0.14,0.8,nv3dCol("#6d4c41"),0,5);
     B.cone(cx,0.6,cz,0.85,2.1,nv3dCol(pal.tree),0,7);}
   }else nv3dTree(B,T,x,y,reg,lvl,7);
  }
  else if(c==="F"){
   B.box(cx,0.32,cz,1.02,0.1,0.09,nv3dCol("#a1887f"));
   B.box(cx,0.58,cz,1.02,0.1,0.09,nv3dCol("#a1887f"));
   [-0.38,0,0.38].forEach(function(o){
    B.box(cx+o,0.36,cz,0.13,0.72,0.13,nv3dCol("#8d6e63"));});
  }else if(c==="L"){
   T.disc(cx,0.02,cz,0.34,nv3dCol("#000000",0.24),0,9,0.7);
   B.cyl(cx,0,cz,0.06,1.55,nv3dCol("#37474f"),0,6);
   B.sphere(cx,1.72,cz,0.2,nv3dCol("#fff9c4"),2,8);
   B.cone(cx,1.86,cz,0.34,0.3,nv3dCol("#37474f"),0,8);
   if(nvIsNight()||b==="under"||b==="origin")
    T.sphere(cx,1.72,cz,0.62,nv3dCol("#ffe9a0",0.28),2,8);
  }else if(c==="C"){
   B.sphere(cx,0.35,cz,0.95,nv3dCol("#78909c"),0,8,0.85);
   B.disc(cx,0.72,cz+0.78,0.42,nv3dCol("#10222e"),0,10,1.25);
   B.octa(cx-0.55,0.75,cz+0.45,0.16,0.34,nv3dCol(pal.accent),2,1);
  }else if(c==="P"){
   T.disc(cx,0.03,cz,0.85,nv3dCol("#ffd54f",0.4),2,14,1);
   for(var pi=0;pi<12;pi++){var pa=pi/12*Math.PI*2;
    B.box(cx+Math.cos(pa)*0.52,1.05+Math.sin(pa)*0.72,cz,
     0.2,0.2,0.2,nv3dCol("#ffd54f"),2,pa);}
   T.disc(cx,1.05,cz,0.5,nv3dCol("#fff8e1",0.5),2,12,1.35);
  }
 }
 /* pilares de ruinas */
 [[33,23],[37,23],[33,26],[37,26]].forEach(function(p){
  var cx=p[0]+0.5,cz=p[1]+0.5;
  T.disc(cx,0.02,cz,0.5,nv3dCol("#000000",0.25),0,10,0.7);
  B.cyl(cx,0,cz,0.34,2.1,nv3dCol("#b8b2a4"),0,9);
  B.box(cx,2.2,cz,0.95,0.24,0.95,nv3dCol("#98917f"));
  B.box(cx,0.14,cz,0.95,0.28,0.95,nv3dCol("#98917f"));
  B.octa(cx,2.62,cz,0.2,0.34,nv3dCol(pal.accent),2,0.6);
 });
 /* props grandes zonas nuevas v1.7.75 */
 [[44,4],[61,14],[43,27],[61,33],[10,39],[34,41],[52,42]].forEach(function(p,i){
  var cx=p[0]+0.5,cz=p[1]+0.5;
  T.disc(cx,0.02,cz,0.75,nv3dCol("#000000",0.25),0,10,0.7);
  if(b==="under"||b==="origin"||i%2===0)
   B.octa(cx,1.5,cz,0.55,1.6,nv3dCol(i%2?pal.accent:pal.tree),2,i*0.7);
  else B.cone(cx,0,cz,0.75,2.9,nv3dCol(pal.tree),0,8);
 });
 /* mercado/fiesta */
 if(nvIsMarket()||nvIsFestival()){
  [[16,12],[19,12],[22,12]].forEach(function(p,i){
   var cx=p[0]+0.5,cz=p[1]+0.5;
   var col=["#c62828","#1565c0","#2e7d32"][i];
   B.box(cx,0.45,cz,1.7,0.9,1.1,nv3dCol("#d7ccc8"));
   B.prism(cx,1.55,cz,2.1,0.8,1.6,nv3dCol(col));
   [-0.85,0.85].forEach(function(o){
    B.cyl(cx+o,0,cz+0.65,0.06,1.55,nv3dCol("#6d4c41"),0,5);});
   B.sphere(cx-0.4,1.02,cz+0.35,0.2,nv3dCol("#ffd54f"),2,6);
   B.sphere(cx+0.35,1.02,cz+0.35,0.2,nv3dCol("#ef5350"),2,6);
  });
 }
 return {opaque:B,trans:T};
}

/* --- entidades dinámicas 3D --- */
function nv3dPerson(B,T,x,z,dir,phase,cols,scale,isPlayer){
 scale=scale||1;
 var moving=Math.abs(phase)>0.01;
 var swing=moving?Math.sin(phase)*0.55:0;
 var bob=moving?Math.abs(Math.sin(phase))*0.07:Math.sin(nvAnim.t*2+x)*0.02;
 var ry=dir==="left"?-Math.PI/2:dir==="right"?Math.PI/2:dir==="up"?Math.PI:0;
 var cos=Math.cos(ry),sin=Math.sin(ry);
 function L(lx,ly,lz){return [x+lx*cos+lz*sin,ly+bob,z-lx*sin+lz*cos];}
 T.disc(x,0.025,z,0.42*scale,nv3dCol("#000000",0.3),0,10,0.7);
 /* piernas con balanceo */
 [-1,1].forEach(function(s){
  var hip=L(s*0.14*scale,0.52*scale,0);
  var foot=L(s*0.14*scale,0.05,(s>0?swing:-swing)*0.34*scale);
  B.box((hip[0]+foot[0])/2,(hip[1]+foot[1])/2,(hip[2]+foot[2])/2,
   0.19*scale,0.55*scale,0.22*scale,nv3dCol(cols.pants),0,ry);
  var sh=L(s*0.14*scale,0.06,(s>0?swing:-swing)*0.38*scale+0.08);
  B.box(sh[0],sh[1],sh[2],0.22*scale,0.12*scale,0.36*scale,
   nv3dCol(isPlayer?"#c62828":"#37474f"),0,ry);
 });
 /* torso, brazos, cabeza, pelo/gorra */
 var torso=L(0,0.92*scale,0);
 B.box(torso[0],torso[1],torso[2],0.58*scale,0.72*scale,0.36*scale,
  nv3dCol(cols.shirt),0,ry);
 var belt=L(0,0.6*scale,0);
 B.box(belt[0],belt[1],belt[2],0.6*scale,0.13*scale,0.38*scale,
  nv3dCol(cols.shirt2||cols.shirt),0,ry);
 [-1,1].forEach(function(s){
  var sh=L(s*0.4*scale,1.12*scale,(s>0?-swing:swing)*0.26*scale);
  B.box(sh[0],sh[1],sh[2],0.17*scale,0.62*scale,0.2*scale,
   nv3dCol(cols.shirt),0,ry);
  var hand=L(s*0.4*scale,0.76*scale,(s>0?-swing:swing)*0.3*scale);
  B.sphere(hand[0],hand[1],hand[2],0.11*scale,nv3dCol(cols.skin),0,6);
 });
 var head=L(0,1.62*scale,0);
 B.sphere(head[0],head[1],head[2],0.34*scale,nv3dCol(cols.skin),0,6,1.05);
 var hair=L(0,1.82*scale,-0.05*scale);
 B.sphere(hair[0],hair[1],hair[2],0.36*scale,
  nv3dCol(isPlayer?"#c62828":cols.hair),0,6,0.72);
 if(isPlayer){var brim=L(0,1.78*scale,0.38*scale);
  B.box(brim[0],brim[1],brim[2],0.52*scale,0.07,0.34*scale,
   nv3dCol("#c62828"),0,ry);
  var pack=L(0,0.98*scale,-0.3*scale);
  B.box(pack[0],pack[1],pack[2],0.5*scale,0.62*scale,0.24*scale,
   nv3dCol("#ef6c00"),0,ry);
  B.octa(pack[0],pack[1]+0.1,pack[2]-0.16*scale,0.12,0.2,
   nv3dCol("#ffd54f"),2,ry);}
 /* ojos */
 [-1,1].forEach(function(s){
  var eye=L(s*0.13*scale,1.64*scale,0.31*scale);
  B.sphere(eye[0],eye[1],eye[2],0.045*scale,nv3dCol("#212121"),2,5);});
}
function nv3dCreature(B,T,sp,x,z,scale,flip,phase,corrupt){
 scale=scale||1;
 var c=corrupt?["#5e35b1","#311b92","#ff1744"]:sp.c;
 var bob=Math.sin(phase||0)*0.08;
 var ry=flip?-Math.PI/2:Math.PI/2;
 if(sp.shape==="ghost"||sp.shape==="owl"||sp.shape==="wing")bob+=0.35;
 var cy=(0.62+bob)*scale;
 T.disc(x,0.025,z,0.55*scale,nv3dCol("#000000",0.3),0,10,0.7);
 var big=sp.stage>=2?1.18:sp.stage===1?1.05:0.92;
 B.sphere(x,cy,z,0.52*scale*big,nv3dCol(c[0]),0,6,0.88);
 B.sphere(x,cy-0.12*scale,z+0.3*scale,0.36*scale,nv3dCol(c[2]),0,6,0.8);
 /* cabeza */
 var hx=x+(flip?-0.42:0.42)*scale*0.55;
 B.sphere(hx,cy+0.42*scale,z,0.36*scale*big,nv3dCol(c[0]),0,6);
 /* orejas/cuernos/cresta según forma */
 if(sp.shape==="dragon"||sp.shape==="serpent"||sp.shape==="deer"){
  [-1,1].forEach(function(s){
   B.cone(hx+s*0.22*scale,cy+0.68*scale,z,0.11*scale,0.5*scale,
    nv3dCol(c[1]),0,6);});
 }else if(sp.shape==="mushroom"){
  B.cone(hx,cy+0.62*scale,z,0.55*scale,0.42*scale,nv3dCol(c[1]),0,9);
  B.sphere(hx,cy+0.98*scale,z,0.1*scale,nv3dCol("#ffffff"),2,6);
 }else{
  [-1,1].forEach(function(s){
   B.cone(hx+s*0.24*scale,cy+0.66*scale,z,0.15*scale,0.42*scale,
    nv3dCol(c[1]),0,6);});
 }
 /* ojos brillantes */
 [-1,1].forEach(function(s){
  B.sphere(hx+(flip?-0.3:0.3)*scale,cy+0.48*scale,z+s*0.17*scale,
   0.06*scale,nv3dCol(corrupt?"#ff1744":"#212121"),2,5);});
 /* patas / aletas / alas / cola */
 if(sp.shape==="wing"||sp.shape==="owl"||sp.shape==="dragon"){
  [-1,1].forEach(function(s){
   var flap=Math.sin((phase||0)*1.6)*0.22;
   B.box(x-0.1*scale,cy+0.32*scale+flap,z+s*0.72*scale,
    0.75*scale,0.07,0.62*scale,nv3dCol(c[1]),0,s*0.35);});
 }else if(sp.shape!=="ghost"&&sp.shape!=="serpent"&&sp.shape!=="whale"){
  [[-0.3,-0.28],[0.3,-0.28],[-0.3,0.28],[0.3,0.28]].forEach(function(o){
   B.cyl(x+o[0]*scale,0,z+o[1]*scale,0.11*scale,0.42*scale,
    nv3dCol(c[1]),0,6);});
 }
 /* cola Prisma */
 var tx=x+(flip?0.62:-0.62)*scale;
 B.octa(tx,cy+0.12*scale,z,0.2*scale,0.42*scale,nv3dCol(c[1]),2,ry);
 if(corrupt||sp.legendary)
  T.sphere(x,cy+0.25*scale,z,0.95*scale,
   nv3dCol(corrupt?"#9575cd":"#ffd54f",0.22),2,9);
}
var nv3dDynLvl=2;
function nv3dNear(x,z,r){var dx=x-(nvPlayer.x+0.5),dz=z-(nvPlayer.y+0.5);
 return dx*dx+dz*dz<=(r||27)*(r||27);}
function nv3dBuildDynamic(reg,lvl,t){
 nv3dDynLvl=lvl;
 var B=nv3dBuilder(),T=nv3dBuilder();
 var map=nvGenMap(reg),pal=reg.pal,st=nvRegState(reg.id);
 var poi=nvXPoi(reg),s=nvXState(reg);
 /* POIs v1.7.75 en 3D */
 poi.signs.forEach(function(p){if(!nv3dNear(p.x,p.y))return;
  var cx=p.x+0.5,cz=p.y+0.5;
  T.disc(cx,0.02,cz,0.36,nv3dCol("#000000",0.25),0,9,0.7);
  B.cyl(cx,0,cz,0.07,1.05,nv3dCol("#6d4c41"),0,6);
  B.box(cx,1.22,cz,0.95,0.52,0.1,nv3dCol("#a1887f"));
  B.octa(cx,1.22,cz+0.09,0.14,0.22,nv3dCol(pal.accent),2,0);
 });
 poi.stars.forEach(function(p,i){if(s.stars[i]||!nv3dNear(p.x,p.y))return;
  var cx=p.x+0.5,cz=p.y+0.5,cy=1.05+Math.sin(t*3+i)*0.16;
  T.sphere(cx,cy,cz,0.62,nv3dCol("#ffd54f",0.3),2,8);
  B.octa(cx,cy,cz,0.34,0.52,nv3dCol("#ffd54f"),2,t*1.8+i);
  B.octa(cx,cy,cz,0.18,0.3,nv3dCol("#fff59d"),2,-t*2.2+i);
 });
 poi.chests.forEach(function(p,i){if(!nv3dNear(p.x,p.y))return;
  var cx=p.x+0.5,cz=p.y+0.5;
  T.disc(cx,0.02,cz,0.55,nv3dCol("#000000",0.28),0,10,0.7);
  B.box(cx,0.32,cz,0.95,0.58,0.72,nv3dCol(s.chests[i]?"#8d6e63":"#6d4c41"));
  B.prism(cx,0.6,cz,1.0,0.36,0.78,nv3dCol(p.secret?"#7e57c2":"#a1887f"));
  B.box(cx,0.52,cz+0.4,0.2,0.34,0.08,nv3dCol("#ffd54f"),2);
  if(!s.chests[i])T.sphere(cx,0.85+Math.sin(t*4+i)*0.08,cz,0.34,
   nv3dCol("#ffd54f",0.35),2,8);
 });
 poi.nodes.forEach(function(p,i){if(!nv3dNear(p.x,p.y))return;
  var cx=p.x+0.5,cz=p.y+0.5,ready=s.nodes[i]!==(nvSave.day||1);
  var a=ready?1:0.45;
  if(p.k==="fish"){
   T.disc(cx,0.04,cz,0.42+Math.sin(t*3+i)*0.07,
    nv3dCol("#ffffff",0.55*a),2,12,1);
   B.cone(cx,0.12,cz,0.2,0.42,nv3dCol("#29b6f6",a),2,6);
  }else if(p.k==="mine"){
   B.cone(cx,0,cz,0.55,0.95,nv3dCol("#78909c",a),0,7);
   B.octa(cx,1.08,cz,0.2,0.38,nv3dCol(pal.accent,a),2,t+i);
  }else{
   for(var bb=-2;bb<3;bb++)
    B.cone(cx+bb*0.16,0,cz+(bb%2)*0.14,0.11,0.85,
     nv3dCol(pal.grass,a),0,5);
   B.sphere(cx,0.72,cz,0.15,nv3dCol("#ef5350",a),2,6);
   B.sphere(cx+0.3,0.55,cz+0.2,0.13,nv3dCol("#ef5350",a),2,6);
  }
 });
 poi.stones.forEach(function(p){if(!nv3dNear(p.x,p.y))return;
  var cx=p.x+0.5,cz=p.y+0.5;
  T.disc(cx,0.02,cz,0.5,nv3dCol("#000000",0.26),0,10,0.7);
  B.box(cx,0.72,cz,0.72,1.45,0.42,nv3dCol("#607d8b"));
  B.octa(cx,1.72,cz,0.2,0.34,
   nv3dCol(s.puzzleDone||s.puzzle>p.s?"#ffd54f":"#eceff1"),2,t*0.8+p.s);
 });
 poi.trainers.forEach(function(p,i){if(!nv3dNear(p.x,p.y))return;
  nv3dPerson(B,T,p.x+0.5,p.y+0.5,"down",t*2+i,
   {shirt:pal.accent,shirt2:pal.accent,pants:"#263238",
    skin:"#d7a17a",hair:"#212121"},1.05,false);
 });
 nvXWilds(reg).forEach(function(w){if(!nv3dNear(w.x,w.y))return;
  nv3dCreature(B,T,NV_SPECIES[w.sp],w.x+0.5,w.y+0.5,0.9,w.dir<0,w.ph,false);
 });
 /* objetivos de historia */
 if(st.stage===0){
  var tr=map.objs.trapped;
  nv3dCreature(B,T,NV_SPECIES[reg.lines[2]*3],tr.x+0.5,tr.y+0.5,0.95,false,t*5,false);
 }
 map.objs.tablets.forEach(function(o,i){
  if(st.stage===2&&st.tablets<=i){
   B.box(o.x+0.5,0.55,o.y+0.5,0.62,1.1,0.3,nv3dCol("#8d6e63"));
   B.octa(o.x+0.5,1.35,o.y+0.5,0.18,0.32,nv3dCol("#ffd54f"),2,t*2+i);
  }});
 if(st.stage===3){
  var g=map.objs.guardian;
  nv3dCreature(B,T,NV_SPECIES[reg.lines[5]*3+2],g.x+0.5,g.y+0.5,1.65,false,t*3,true);
 }
 nvEnsureV6();var li=NV_REGIONS.indexOf(reg);
 if(st.stage>=5&&!(nvSave.legend[reg.id]&&nvSave.legend[reg.id].purified)){
  nv3dCreature(B,T,NV_SPECIES[NV_LEGENDS[li].sp],35.5,23.5,2.0,false,t*2.4,true);
 }
 /* NPCs vivos */
 map.npcs.forEach(function(n){
  if(n.inside||!nv3dNear(n.x,n.y))return;
  var cols=n.role==="captain"?{shirt:"#1565c0",shirt2:"#0d47a1",pants:"#263238",skin:n.colors.skin,hair:n.colors.hair}
   :n.role==="prof"?{shirt:"#ffffff",shirt2:"#cfd8dc",pants:"#5e35b1",skin:n.colors.skin,hair:n.colors.hair}
   :n.role==="guard"?{shirt:"#2e7d32",shirt2:"#1b5e20",pants:"#37474f",skin:n.colors.skin,hair:n.colors.hair}
   :n.colors;
  var scale=n.job==="child"?0.78:n.job==="elder"?0.95:1.05;
  nv3dPerson(B,T,n.x+0.5,n.y+0.5,n.dir,n.moving?n.ph:0,cols,scale,false);
 });
 if(nvEscort){
  var en=map.npcs[nvEscort.npc];
  if(en)nv3dPerson(B,T,nvEscort.x+0.5,nvEscort.y+0.5,"down",t*8,en.colors,0.9,false);
 }
 /* vehículo Prisma montado (caja 3D simple bajo el jugador) */
 nvEnsureV6();
 if(nvSave.vehicles.mounted){
  var veh=nvVehicle(nvSave.vehicles.mounted);
  var vc=["#c62828","#1565c0","#2e7d32","#f9a825","#7e57c2"][nvSave.vehicles.color||0];
  var ry=nvPlayer.dir==="left"?-Math.PI/2:nvPlayer.dir==="right"?Math.PI/2:
   nvPlayer.dir==="up"?Math.PI:0;
  B.box(nvPlayer.x+0.5,0.38,nvPlayer.y+0.5,0.95,0.5,1.55,nv3dCol(vc),0,ry);
  B.box(nvPlayer.x+0.5,0.78,nvPlayer.y+0.5,0.8,0.42,0.85,
   nv3dCol("#b3e5fc"),2,ry);
  T.sphere(nvPlayer.x+0.5,0.25,nvPlayer.y+0.5,0.95,
   nv3dCol("#69f0ae",0.25),2,9);
 }
 /* jugador + compañero */
 nv3dPerson(B,T,nvPlayer.x+0.5,nvPlayer.y+0.5,nvPlayer.dir,
  nvPlayer.moving?nvPlayer.frame:0,
  {shirt:"#1976d2",shirt2:"#0d47a1",pants:"#263238",
   skin:"#ffccbc",hair:"#3e2723"},1.12,true);
 var lead=nvLead();
 if(lead&&lead.hp>0){
  var bx=nvPlayer.x-(nvPlayer.dir==="left"?-1.05:nvPlayer.dir==="right"?1.05:0.8);
  var by=nvPlayer.y+(nvPlayer.dir==="up"?0.8:nvPlayer.dir==="down"?-0.55:0.25);
  nv3dCreature(B,T,NV_SPECIES[lead.sp],bx+0.5,by+0.5,0.78,
   nvPlayer.dir==="left",t*6,false);
 }
 /* nubes a la deriva + sol/luna */
 if(lvl>0&&reg.biome!=="under"){
  for(var ci=0;ci<(lvl===2?5:3);ci++){
   var cloudX=((ci*17+t*0.55)%(NV_W+24))-12;
   var cloudZ=6+ci*6+Math.sin(ci*3)*3,cloudY=13+ci*1.3;
   var cc=nv3dCol(reg.biome==="origin"?"#39406e":"#ffffff",0.88);
   T.sphere(cloudX,cloudY,cloudZ,2.4,cc,0,6,0.42);
   T.sphere(cloudX+1.9,cloudY-0.25,cloudZ+0.5,1.7,cc,0,6,0.42);
   T.sphere(cloudX-1.9,cloudY-0.3,cloudZ-0.4,1.5,cc,0,6,0.42);
  }
 }
 return {opaque:B,trans:T};
}
function nv3dParticles(reg,lvl,t){
 var B=nv3dBuilder();
 var weather=nvWeather(reg),b=reg.biome;
 var hour=nvClockMin()/60,night=hour>=19.8||hour<5.8;
 var conf={valley:"#fff0a0",coast:"#beefff",desert:"#ffcd78",snow:"#ffffff",
  jungle:"#beffaa",islands:"#aaf5ff",under:"#ffaa5a",origin:"#c8aaff"}[b]||"#fff0a0";
 if(weather==="rain"||weather==="storm")conf="#b4dcff";
 else if(weather==="snow")conf="#ffffff";
 else if(night&&b!=="under"&&b!=="origin")conf="#dcff96";
 var count=lvl===0?36:lvl===1?90:170;
 var px=nvPlayer.x+0.5,pz=nvPlayer.y+0.5;
 for(var i=0;i<count;i++){
  var fall=(weather==="rain"||weather==="storm")?7:weather==="snow"?1.6:0.55;
  var x=px+(nv3dHash(i,1,3)-0.5)*30+Math.sin(t*0.7+i)*0.7;
  var z=pz+(nv3dHash(i,2,3)-0.5)*26;
  var y=7-((nv3dHash(i,3,3)*7+t*fall*(0.6+nv3dHash(i,4,3)))%7);
  if(weather!=="rain"&&weather!=="storm"&&weather!=="snow")
   y=0.4+((nv3dHash(i,3,3)*4.5+t*0.35)%4.5);
  B.p.push(x,y,z);B.n.push(0,1,0);
  var c=nv3dCol(conf,0.9);B.c.push(c[0],c[1],c[2],c[3]);B.k.push(4);
 }
 /* estrellas noche/origen */
 if(night||b==="origin"){
  for(var si=0;si<90;si++){
   B.p.push(px+(nv3dHash(si,7,1)-0.5)*90,16+nv3dHash(si,8,1)*22,
    pz-24-nv3dHash(si,9,1)*30);
   B.n.push(0,1,0);B.c.push(1,1,1,0.95);B.k.push(4);
  }
 }
 return B;
}

/* --- etiquetas 2D proyectadas sobre el 3D --- */
function nv3dLabels(ctx,W,H,reg,t){
 var map=nvGenMap(reg);
 ctx.clearRect(0,0,W,H);
 ctx.textAlign="center";
 function label(x,y,z,text,bg,fg,size){
  var p=nv3dProject(x,y,z,W,H);if(!p||p[2]>42)return;
  ctx.font="700 "+(size||Math.max(20,Math.min(34,H*0.026)))+"px sans-serif";
  var tw=ctx.measureText(text).width+22,th=(size||30)+14;
  ctx.fillStyle=bg||"rgba(8,25,38,.82)";
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(p[0]-tw/2,p[1]-th/2,tw,th,9);
  else ctx.rect(p[0]-tw/2,p[1]-th/2,tw,th);
  ctx.fill();
  ctx.fillStyle=fg||"#fff";ctx.fillText(text,p[0],p[1]+th*0.18);
 }
 map.npcs.forEach(function(n){
  if(n.inside)return;
  var near=Math.abs(n.x-nvPlayer.x)+Math.abs(n.y-nvPlayer.y)<7;
  if(n.role==="captain"||n.role==="prof"||near)
   label(n.x+0.5,2.55,n.y+0.5,n.name);
  if(n.bubble&&near)label(n.x+1.15,2.9,n.y+0.5,n.bubble,
   "rgba(255,253,245,.95)","#17301f");
 });
 map.houses.forEach(function(h,hi){
  var dist=Math.abs(h.doorX-nvPlayer.x)+Math.abs(h.y+h.h-nvPlayer.y);
  if(dist>13)return;
  var open=nvBuildingOpen(hi,reg,map);
  label(h.doorX+0.5,3.95,h.y+h.h+0.4,
   (open?"🚪 ":"🔒 ")+nvHoursText(hi,reg,map),
   open?"rgba(46,125,50,.92)":"rgba(55,71,79,.92)");
 });
 var mq=nvMainQuest(reg);
 if(mq&&mq.points)mq.points.forEach(function(pn,i){
  var p=NV_QPOINTS[pn];if(!p)return;
  if((mq.type==="puzzle"||mq.type==="race"||mq.type==="keys")&&i<mq.n)return;
  label(p[0]+0.5,2.1+Math.sin(t*4+i)*0.16,p[1]+0.5,"◆",
   "rgba(109,76,0,.0)","#ffd54f",Math.max(34,H*0.045));
 });
 var poi=nvXPoi(reg);
 poi.trainers.forEach(function(p,i){
  label(p.x+0.5,2.75+Math.sin(t*3+i)*0.1,p.y+0.5,"🛡️",
   "rgba(0,0,0,0)","#fff",Math.max(28,H*0.036));
 });
 poi.stones.forEach(function(p){
  label(p.x+0.5,1.15,p.y+0.78,["☀","☾","★"][p.s],
   "rgba(0,0,0,0)","#fff",Math.max(26,H*0.034));
 });
 var st=nvRegState(reg.id);
 if(st.stage===0)label(map.objs.trapped.x+0.5,2.0,map.objs.trapped.y+0.5,"!",
  "rgba(198,40,40,.92)","#fff");
 nvEnsureV6();var li=NV_REGIONS.indexOf(reg);
 if(st.stage>=5&&!(nvSave.legend[reg.id]&&nvSave.legend[reg.id].purified))
  label(35.5,4.4,23.5,NV_LEGENDS[li].emoji+" ◆",
   "rgba(49,27,146,.88)","#ffd54f");
 if(nvVehicleMission){
  var vp=NV_QPOINTS[nvVehicleMission.points[nvVehicleMission.n]];
  if(vp)label(vp[0]+0.5,2.1,vp[1]+0.5,"◆","rgba(0,0,0,0)","#69f0ae",
   Math.max(34,H*0.045));
 }
 /* grado cinematográfico + clima 2D suave encima */
 nvFxWorld(ctx,W,H,Math.max(34,Math.min(W/13.5,H/10.5)),reg);
 var weather=nvWeather(reg);
 if(weather==="fog"){ctx.fillStyle="rgba(220,230,240,.16)";ctx.fillRect(0,0,W,H);}
}

/* --- render principal 3D --- */
function nv3dDraw(ctx2d,W,H){
 if(!nv3dInit())return false;
 var cv=nv3dCanvas(),gl=nv3d.gl,reg=nvRegion(),lvl=nvFxLevel(),t=nvAnim.t;
 cv.style.display="block";
 var scale=lvl===0?1:lvl===1?Math.min(1.5,window.devicePixelRatio||1):
  Math.min(2,window.devicePixelRatio||1);
 var cw=Math.max(2,Math.floor(cv.clientWidth*scale));
 var ch=Math.max(2,Math.floor(cv.clientHeight*scale));
 if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;}
 gl.viewport(0,0,cw,ch);
 /* cielo / luz por hora y bioma */
 var hour=nvClockMin()/60,b=reg.biome;
 var phase=(b==="under"||b==="origin")?"crystal":
  hour>=17.5&&hour<19.8?"dusk":hour>=19.8||hour<5.8?"night":hour<8?"dawn":"day";
 var sky={day:[0.45,0.76,0.96],dawn:[0.98,0.72,0.5],dusk:[0.96,0.55,0.38],
  night:[0.05,0.08,0.24],crystal:b==="origin"?[0.04,0.06,0.19]:[0.13,0.1,0.2]}[phase];
 var weather=nvWeather(reg);
 if(weather==="storm"||weather==="rain")sky=[sky[0]*0.55,sky[1]*0.6,sky[2]*0.72];
 if(weather==="fog")sky=[0.78,0.84,0.88];
 gl.clearColor(sky[0],sky[1],sky[2],1);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gl.disable(gl.BLEND);
 gl.useProgram(nv3d.prog);
 /* cámara tercera persona suave */
 var aspect=cw/ch;
 var dist=aspect<0.85?13.5:aspect<1.3?11.5:10.2;
 var height=aspect<0.85?10:7.9;
 /* stick derecho / arrastre gira un poco la cámara */
 try{var pads=navigator.getGamepads?navigator.getGamepads():[];
  for(var gi=0;gi<pads.length;gi++){var gp=pads[gi];if(!gp)continue;
   if(gp.axes[2]&&Math.abs(gp.axes[2])>0.25)
    nv3d.yaw=Math.max(-0.65,Math.min(0.65,nv3d.yaw+gp.axes[2]*0.02));
   break;}}catch(e){}
 var tx=nvPlayer.x+0.5,tz=nvPlayer.y+0.5;
 var desired=[tx+Math.sin(nv3d.yaw)*dist,height,
  tz+Math.cos(nv3d.yaw)*dist];
 if(!nv3d.cam||Math.abs(nv3d.cam[0]-desired[0])>26||
    Math.abs(nv3d.cam[2]-desired[2])>26)nv3d.cam=desired.slice();
 else{var k=0.085;
  nv3d.cam[0]+=(desired[0]-nv3d.cam[0])*k;
  nv3d.cam[1]+=(desired[1]-nv3d.cam[1])*k;
  nv3d.cam[2]+=(desired[2]-nv3d.cam[2])*k;}
 var at=[tx,1.05,tz-2.1];
 var mvp=nv3dMul(nv3dPersp(0.96,aspect,0.1,120),nv3dLook(nv3d.cam,at));
 nv3d.mvp=mvp;
 var sun=phase==="night"?[-0.4,0.8,-0.45]:
  phase==="dusk"?[-0.85,0.32,-0.3]:phase==="dawn"?[0.85,0.38,-0.3]:
  [0.55,0.95,-0.42];
 var amb=phase==="night"?[0.3,0.34,0.52]:
  phase==="dusk"?[0.52,0.38,0.34]:phase==="dawn"?[0.54,0.44,0.36]:
  phase==="crystal"?[0.46,0.4,0.58]:[0.52,0.54,0.52];
 gl.uniformMatrix4fv(nv3d.loc.mvp,false,mvp);
 gl.uniform1f(nv3d.loc.time,t);
 gl.uniform3fv(nv3d.loc.cam,nv3d.cam);
 gl.uniform3fv(nv3d.loc.sun,sun);
 gl.uniform3fv(nv3d.loc.amb,amb);
 gl.uniform3fv(nv3d.loc.fog,sky);
 /* estático cacheado por región+calidad+noche (ventanas/lámparas) */
 var key=reg.id+"|"+lvl+"|"+(nvIsNight()?1:0)+"|"+
  (nvIsMarket()||nvIsFestival()?1:0);
 if(nv3d.staticKey!==key){
  if(nv3d.staticBuf)gl.deleteBuffer(nv3d.staticBuf.buf);
  if(nv3d.transBuf)gl.deleteBuffer(nv3d.transBuf.buf);
  var built=nv3dBuildStatic(reg,lvl);
  nv3d.staticBuf=nv3dUpload(built.opaque);
  nv3d.transBuf=nv3dUpload(built.trans);
  nv3d.staticKey=key;
 }
 nv3dDrawBuf(nv3d.staticBuf);
 var dyn=nv3dBuildDynamic(reg,lvl,t);
 var dynItem=nv3dUpload(dyn.opaque,nv3d.dynBuf);
 nv3dDrawBuf(dynItem);
 /* transparentes: agua, sombras, brillos */
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 gl.depthMask(false);
 nv3dDrawBuf(nv3d.transBuf);
 var dynT=nv3dUpload(dyn.trans,nv3d.dynBuf);
 nv3dDrawBuf(dynT);
 var pts=nv3dUpload(nv3dParticles(reg,lvl,t),nv3d.pointBuf);
 nv3dDrawBuf(pts,gl.POINTS);
 gl.depthMask(true);gl.disable(gl.BLEND);
 /* etiquetas + FX sobre canvas 2D */
 nv3dLabels(ctx2d,W,H,reg,t);
 return true;
}

/* --- joystick táctil + arrastre de cámara --- */
var nvJoyId=null,nvCamDrag=null;
function nvJoyStart(e,el){
 nvJoyId=e.pointerId;
 try{el.setPointerCapture(e.pointerId);}catch(err){}
 nvJoyMove(e,el);
}
function nvJoyMove(e,el){
 if(nvJoyId!==e.pointerId)return;
 var r=el.getBoundingClientRect();
 var dx=(e.clientX-(r.left+r.width/2))/(r.width/2);
 var dy=(e.clientY-(r.top+r.height/2))/(r.height/2);
 var mag=Math.sqrt(dx*dx+dy*dy);
 if(mag>1){dx/=mag;dy/=mag;mag=1;}
 var knob=el.querySelector(".nv-joy-knob");
 if(knob)knob.style.transform="translate("+(dx*34)+"px,"+(dy*34)+"px)";
 nvKeysHeld.up=nvKeysHeld.down=nvKeysHeld.left=nvKeysHeld.right=false;
 if(mag>0.32){
  if(Math.abs(dx)>Math.abs(dy))nvKeysHeld[dx<0?"left":"right"]=true;
  else nvKeysHeld[dy<0?"up":"down"]=true;
 }
}
function nvJoyEnd(e,el){
 if(nvJoyId!==e.pointerId)return;
 nvJoyId=null;
 nvKeysHeld.up=nvKeysHeld.down=nvKeysHeld.left=nvKeysHeld.right=false;
 var knob=el&&el.querySelector(".nv-joy-knob");
 if(knob)knob.style.transform="translate(0px,0px)";
}
