(()=>{
const originalPush=push,originalBack=back,originalShow=show;
let active=null,lastOpener=null;
const ease='cubic-bezier(.23,1,.32,1)';
const exitEase='cubic-bezier(.22,.72,.18,1)';
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function settingsRoot(){const screens=[...document.querySelectorAll('#view .scr[data-n="sets"]')];return screens.at(-1)||null}
function titleRect(element){
 if(!element)return null;
 const walker=document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
 let node;
 while(node=walker.nextNode()){
  if(!node.textContent.trim())continue;
  const range=document.createRange();range.selectNodeContents(node);
  const rect=range.getBoundingClientRect();if(rect.width&&rect.height)return rect;
 }
 return element.getBoundingClientRect()
}
function captureTitleOrigin(element,panel){
 const rect=titleRect(element),box=panel.getBoundingClientRect();
 return rect?{left:rect.left-box.left,top:rect.top-box.top,height:rect.height,fontSize:parseFloat(getComputedStyle(element).fontSize)}:null
}
function makeSettingsPage(args){
 const result=SCR.sub(args||{});if(!result?.h)return null;
 const temp=document.createElement('div');temp.innerHTML=result.h;
 const title=temp.querySelector('.top .h1')?.textContent.trim()||'Настройки';
 temp.querySelector('.top')?.remove();
 const page=document.createElement('div');page.className='settings-stack-page';
 page.innerHTML=temp.innerHTML||'<div class="settings-stack-placeholder"></div>';
 localizeElement(page);
 return{args,title,page,origin:null}
}
function updateSettingsHeader(opener){
 const current=active.pages[active.pages.length-1];
 active.backButton.innerHTML=ic('back',22,2);
 active.title.textContent=tr(current.title);
 const rect=titleRect(opener),heading=active.title.getBoundingClientRect();
 if(rect&&heading.width){
  const dx=rect.left-heading.left,dy=rect.top+rect.height/2-heading.top-heading.height/2;
  const scale=Math.max(.65,Math.min(1.2,parseFloat(getComputedStyle(opener).fontSize)/parseFloat(getComputedStyle(active.title).fontSize)));
  if(reducedMotion()){active.title.style.transform='none';return}
  active.title.animate([{transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:1},{transform:'translate(0,0) scale(1)',opacity:1}],{duration:420,easing:ease});
 }else if(!reducedMotion())active.title.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:220,easing:ease});
}
function setUnderlyingMotion(offset=0){
 const under=active.pages[active.pages.length-2];if(under)under.page.style.transform=`translateX(${-offset*.3}px)`;
}
function addSettingsPage(args,opener){
 if(active.closing)return false;
 const next=makeSettingsPage(args);if(!next)return false;
 const previous=active.pages[active.pages.length-1];
 next.origin=captureTitleOrigin(opener,active.panel);
 active.pages.push(next);active.body.appendChild(next.page);active.width=active.root.clientWidth;
 next.page.style.transform=`translateX(${active.width}px)`;
 previous.page.style.transform='translateX(0)';
 requestAnimationFrame(()=>{
  next.page.animate([{transform:`translateX(${active.width}px)`},{transform:'translateX(0)'}],{duration:420,easing:ease}).onfinish=()=>next.page.style.transform='translateX(0)';
  previous.page.animate([{transform:'translateX(0)'},{transform:`translateX(${-active.width*.3}px)`}],{duration:420,easing:ease}).onfinish=()=>previous.page.style.transform=`translateX(${-active.width*.3}px)`;
  setUnderlyingMotion(active.width);
 });
 updateSettingsHeader(opener);return true
}
function openSettingsPanel(args,opener){
 const root=settingsRoot();if(!root)return false;
 const first=makeSettingsPage(args);if(!first)return false;
 const shade=document.createElement('div');shade.className='settings-stack-shade';
 const panel=document.createElement('section');panel.className='settings-stack-panel';panel.setAttribute('aria-label',tr('Настройки'));
 const header=document.createElement('header');header.className='settings-stack-header';
 const backButton=document.createElement('button');backButton.type='button';backButton.setAttribute('aria-label',tr('Назад'));
 const title=document.createElement('span');title.className='settings-stack-title';
 const spacer=document.createElement('span');spacer.setAttribute('aria-hidden','true');
 header.append(backButton,title,spacer);
 const body=document.createElement('div');body.className='settings-stack-body';body.style.cssText='position:absolute;inset:0;overflow:hidden';
 body.appendChild(first.page);panel.append(header,body);root.append(shade,panel);
 backButton.className='ib g settings-stack-back';
 first.origin=captureTitleOrigin(opener,panel);
 active={root,shade,panel,header,backButton,title,body,pages:[first],width:root.clientWidth,pointer:null};
 root.scrollTop=0;
 shade.style.opacity='0';panel.style.transform='translateX(0)';
 backButton.onclick=()=>closeSettingsPage();
 updateSettingsHeader(opener);
 panel.animate([{opacity:0},{opacity:1}],{duration:160,easing:'ease-out'}).onfinish=()=>panel.style.opacity='1';
 shade.animate([{opacity:0},{opacity:.12}],{duration:160,easing:'ease-out'}).onfinish=()=>shade.style.opacity='.12';
 return true
}
function finishSettingsPanel(){
 if(!active)return;
 const state=active;active=null;
 state.panel.remove();state.shade.remove()
}
function closeSettingsPage(){
 if(!active)return false;
 if(active.closing)return true;
 const dragOffset=active.dragOffset||0;active.dragOffset=0;
 if(active.pages.length>1){
  active.closing=true;
  const leaving=active.pages.pop(),under=active.pages[active.pages.length-1];
  active.width=active.root.clientWidth;
  active.panel.animate([{transform:`translateX(${dragOffset}px)`},{transform:'translateX(0)'}],{duration:480,easing:exitEase}).onfinish=()=>active&&(active.panel.style.transform='translateX(0)');
  leaving.page.animate([{transform:`translateX(${dragOffset}px)`},{transform:`translateX(${active.width}px)`}],{duration:480,easing:exitEase}).onfinish=()=>{leaving.page.remove();if(active)active.closing=false};
  under.page.animate([{transform:`translateX(${-dragOffset*.3}px)`},{transform:'translateX(0)'}],{duration:480,easing:exitEase}).onfinish=()=>under.page.style.transform='translateX(0)';
  active.title.getAnimations().forEach(animation=>animation.cancel());
  active.title.style.transform='none';
  active.title.textContent=tr(under.title);
  if(!reducedMotion())active.title.animate([{opacity:0,transform:'translateX(-8px)'},{opacity:1,transform:'none'}],{duration:220,easing:exitEase});
  setUnderlyingMotion(0);return true
 }
 active.closing=true;
 const state=active,width=state.root.clientWidth;
 state.panel.animate([{transform:`translateX(${dragOffset}px)`},{transform:`translateX(${width}px)`}],{duration:480,easing:exitEase}).onfinish=finishSettingsPanel;
 state.shade.animate([{opacity:getComputedStyle(state.shade).opacity},{opacity:0}],{duration:480,easing:exitEase});
 return true
}
document.addEventListener('click',event=>{
 const target=event.target instanceof Element?event.target:null,button=target?.closest('button');
 if(!button)return;
 if((button.getAttribute('onclick')||'').includes("push('sub'"))lastOpener={button}
},true);
show=function(...args){if(active)finishSettingsPanel();return originalShow(...args)};
push=function(name,args){
 if(name==='sub'){
  const root=settingsRoot();
  if(active&&root===active.root){const opener=lastOpener?.button?.isConnected?lastOpener.button:null;lastOpener=null;if(addSettingsPage(args,opener))return}
  if(!active&&S.st[0]?.name==='sets'&&root){const opener=lastOpener?.button?.isConnected?lastOpener.button:null;lastOpener=null;if(openSettingsPanel(args,opener))return}
 }
 lastOpener=null;return originalPush(name,args)
};
back=function(){if(active){closeSettingsPage();return}return originalBack()};
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&active){event.preventDefault();closeSettingsPage()}});
const panelPointerDown=event=>{
 if(!active||active.closing||event.button!==undefined&&event.button!==0)return;
 active.pointer={x:event.clientX,y:event.clientY,lastX:event.clientX,time:performance.now(),lastTime:performance.now(),dragging:false};
};
const panelPointerMove=event=>{
 if(!active?.pointer)return;
 const pointer=active.pointer,dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
 pointer.lastX=event.clientX;pointer.lastTime=performance.now();
 if(dx<=0||Math.abs(dy)>Math.abs(dx))return;
 if(dx>7)pointer.dragging=true;
 if(!pointer.dragging)return;
 event.preventDefault();
 active.dragOffset=dx;
 active.panel.style.transform=`translateX(${dx}px)`;
 const current=active.pages[active.pages.length-1];current.page.style.transform=`translateX(${dx}px)`;
 setUnderlyingMotion(dx)
};
const panelPointerUp=event=>{
 if(!active?.pointer)return;
 const pointer=active.pointer,dx=Math.max(0,event.clientX-pointer.x),elapsed=Math.max(1,performance.now()-pointer.time),velocity=dx/elapsed*1000;
 const dragged=pointer.dragging;active.pointer=null;
 if(dragged&&(dx>active.width*.35||velocity>500)){closeSettingsPage();return}
 if(dragged){
  const current=active.pages[active.pages.length-1],under=active.pages[active.pages.length-2];
  active.dragOffset=0;
  active.panel.animate([{transform:`translateX(${dx}px)`},{transform:'translateX(0)'}],{duration:240,easing:ease}).onfinish=()=>active&&(active.panel.style.transform='translateX(0)');
  current.page.animate([{transform:`translateX(${dx}px)`},{transform:'translateX(0)'}],{duration:240,easing:ease}).onfinish=()=>current.page.style.transform='translateX(0)';
  if(under)under.page.animate([{transform:`translateX(${-dx*.3}px)`},{transform:'translateX(0)'}],{duration:240,easing:ease}).onfinish=()=>under.page.style.transform='translateX(0)';
  setUnderlyingMotion(0)
 }
};
document.addEventListener('pointerdown',panelPointerDown,true);
document.addEventListener('pointermove',panelPointerMove,{capture:true,passive:false});
document.addEventListener('pointerup',panelPointerUp,true);
document.addEventListener('pointercancel',panelPointerUp,true);
})();
