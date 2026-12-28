// Looking at somebody from all sides: the model viewer, the crew screen and joining in all use this.
// One of the files that make up the game. They share their names and load in the order that index.html lists them.
'use strict';
/* ---------- a room to stand in ---------- */
const softLight=(strength=1)=>new THREE.HemisphereLight(0xa8c0f0,0x20222e,strength),sunLight=()=>new THREE.DirectionalLight(0xfff0d8,.8);
// The deck plates, n of them along each side of what they cover.
function deckTiles(n){const t=deckT.clone();t.needsUpdate=true;t.repeat.set(n,n);return t;}
function roundDeck(){const f=new THREE.Mesh(new THREE.CircleGeometry(9,48),lam(0xffffff,{map:deckTiles(6)}));f.rotation.x=-Math.PI/2;return f;}
// A round deck under the sky, for one figure. bare: without the planet. reach: how far the lamp shines.
// light(yaw) takes the lights round with the camera, so that the side you look at is always lit.
function showroom({bare,reach=14}={}){
  const scene=new THREE.Scene(),sun=sunLight(),lamp=new THREE.PointLight(0xfff4e6,.8,reach,1.2);addSky(scene,bare);scene.add(softLight(),sun,lamp,roundDeck());
  return{scene,light(yaw){sun.position.set(Math.sin(yaw+.35)*8,6,Math.cos(yaw+.35)*8);lamp.position.set(Math.sin(yaw)*5,2.4,Math.cos(yaw)*5);}};
}
/* ---------- the camera ---------- */
// Centers the picture on the part of the page that el covers. Returns how wide that is for its height.
function fitTo(cam,el){const r=el.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);cam.aspect=w/h;cam.setViewOffset(w,h,-r.left,-r.top,innerWidth,innerHeight);return w/h;}
// Points v the way that the camera is from what it looks at.
const aroundOf=(v,o)=>v.set(Math.sin(o.yaw)*Math.cos(o.pitch),Math.sin(o.pitch),Math.cos(o.yaw)*Math.cos(o.pitch));
// One finger on box turns the view, two pinch to come closer and slide up or down. With a mouse: drag, wheel, and right-drag to slide.
// at(): what is turned, {yaw, pitch, far, up}, or nothing while there is nobody to look at. tilt, far, up: the least and the most of each (or a function that says).
// Without up the view does not slide; rise(): how much up changes for each pixel. speed: radians for each pixel, across and down. on(event): which touches count. used(): called with each.
function turntable(box,{at,tilt,far,up,rise,speed=[.009,.007],on=e=>!e.target.closest('button'),used=()=>{}}){
  const keep=(v,l)=>{const[a,b]=typeof l==='function'?l():l;return clamp(v,a,b);};
  const turn=(yaw,pitch)=>{const o=at();o.yaw+=yaw;o.pitch=keep(o.pitch+pitch,tilt);},zoom=k=>{const o=at();o.far=keep(o.far*k,far);},slide=y=>{const o=at();if(up)o.up=keep(o.up+y*rise(),up);};
  fingers(box,{on:e=>!!at()&&on(e),turn(dx,dy,e){used();if(up&&e.buttons&2)slide(dy);else turn(-dx*speed[0],dy*speed[1]);},pinch(k,y){used();zoom(1/k);slide(y);},wheel(e){used();zoom(Math.exp(e.deltaY*.001));}});
  return{turn,zoom};
}
// Buttons that switch something on and off, such as slow motion: {id of the button: name in at()}. Returns show(), which makes the buttons say how things are.
function switches(list,at,changed){
  const show=()=>{for(const id in list)$(id).setAttribute('aria-pressed',!!at()[list[id]]);};
  for(const id in list)$(id).onclick=()=>{const o=at();o[list[id]]=!o[list[id]];show();if(changed)changed();};return{show};
}
