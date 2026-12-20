(()=>{
const settingsShow=show;
const updateBlurValue=setIslandBlur;
let filterSequence=0;
function setupJellyBlurSlider(screen){
const range=screen.querySelector('#islandBlur'),wrap=range?.closest('.island-blur-range');
if(!range||!wrap||wrap.dataset.jellyReady)return;
wrap.dataset.jellyReady='true';
const fill=wrap.querySelector('.island-blur-fill'),track=wrap.querySelector('.island-blur-track');
const filterId=`island-blur-jelly-${++filterSequence}`;
const filter=document.createElementNS('http://www.w3.org/2000/svg','svg');
filter.setAttribute('aria-hidden','true');
filter.setAttribute('width','0');
filter.setAttribute('height','0');
filter.classList.add('island-blur-jelly-defs');
filter.innerHTML=`<defs><filter id="${filterId}" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur"/><feColorMatrix in="blur" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -11" result="goo"/><feComposite in="SourceGraphic" in2="goo" operator="atop"/></filter></defs>`;
const layer=document.createElement('span');
layer.className='island-blur-jelly';
layer.style.filter=`url(#${filterId})`;
layer.setAttribute('aria-hidden','true');
const thumb=document.createElement('span');
thumb.className='island-blur-jelly-thumb';
const drop=document.createElement('span');
drop.className='island-blur-jelly-drop';
const value=document.createElement('span');
value.className='island-blur-jelly-value';
value.setAttribute('aria-hidden','true');
layer.append(thumb,drop);
wrap.prepend(filter,layer,value);
const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
const observer=new ResizeObserver(()=>{if(!wrap.isConnected){observer.disconnect();return}syncTargets()});
const makeSpring=(x,k,c)=>({x,t:x,v:0,k,c});
const initialPosition=readPosition(),position=makeSpring(initialPosition,900,50),dropPosition=makeSpring(initialPosition,260,18),dropY=makeSpring(10,420,22),dropScale=makeSpring(.45,420,22),press=makeSpring(1,520,16);
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let dragging=false,focused=false,frame=0,lastTime=0;
function readPosition(){
const bounds=range.getBoundingClientRect(),min=Number(range.min)||0,max=Number(range.max)||100,span=Math.max(0,bounds.width-14),percent=(Number(range.value)-min)/Math.max(1,max-min);
return 7+limit(percent,0,1)*span;
}
function syncTargets(){
position.t=readPosition();
dropPosition.t=position.t;
dropY.t=dragging||focused?-17:10;
dropScale.t=dragging||focused?1:.45;
press.t=dragging?1.12:focused?1.06:1;
wrap.classList.toggle('is-jelly-active',dragging||focused);
value.textContent=range.value;
range._syncJelly=syncTargets;
if(reducedMotion.matches){
for(const state of [position,dropPosition,dropY,dropScale,press]){state.x=state.t;state.v=0}
render();
return;
}
if(!frame){lastTime=performance.now();frame=requestAnimationFrame(animate)}
}
function springStep(state,dt){
state.v+=(-state.k*(state.x-state.t)-state.c*state.v)*dt;
state.x+=state.v*dt;
if(Math.abs(state.x-state.t)<.015&&Math.abs(state.v)<.03){state.x=state.t;state.v=0}
}
function render(){
const speed=Math.min(Math.abs(position.v)/2200,.38),stretch=1+speed,scale=press.x;
thumb.style.transform=`translate3d(${position.x-10}px,0,0) scale(${stretch*scale},${scale/stretch})`;
const tilt=limit((dropPosition.x-position.x)*.9,-28,28),dropTransform=`translate3d(${dropPosition.x-14}px,${dropY.x-14}px,0) rotate(${tilt}deg) scale(${dropScale.x})`;
drop.style.transform=dropTransform;
value.style.transform=dropTransform;
value.style.opacity=limit((dropScale.x-.45)/.35,0,1);
fill.style.width=`${Math.max(0,position.x-7)}px`;
}
function animate(now){
frame=0;
if(!range.isConnected)return;
const dt=Math.min((now-lastTime)/1000,1/30)/4;lastTime=now;
for(let substep=0;substep<4;substep++)for(const state of [position,dropPosition,dropY,dropScale,press])springStep(state,dt);
render();
const unsettled=[position,dropPosition,dropY,dropScale,press].some(state=>state.v!==0||state.x!==state.t);
if(unsettled)frame=requestAnimationFrame(animate);
}
range.addEventListener('input',syncTargets);
range.addEventListener('pointerdown',()=>{focused=false;dragging=true;syncTargets()});
const release=()=>{if(!dragging)return;dragging=false;syncTargets()};
range.addEventListener('pointerup',release);
range.addEventListener('pointercancel',release);
range.addEventListener('lostpointercapture',release);
range.addEventListener('focus',()=>{focused=range.matches(':focus-visible');syncTargets()});
range.addEventListener('blur',()=>{focused=false;syncTargets()});
range.addEventListener('keydown',()=>{if(range.matches(':focus-visible')){focused=true;syncTargets()}});
range.addEventListener('keyup',()=>{if(!dragging){focused=range.matches(':focus-visible');syncTargets()}});
observer.observe(wrap);
syncTargets();
}
show=function(name,args={},direction='f'){
const screen=settingsShow(name,args,direction);
if(name==='sets')requestAnimationFrame(()=>setupJellyBlurSlider(screen));
return screen;
};
setIslandBlur=function(value){
updateBlurValue(value);
document.querySelector('#view .scr:last-child #islandBlur')?._syncJelly?.();
};
})();
