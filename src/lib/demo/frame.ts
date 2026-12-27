/**
 * The marketing pages run the real app in a frame, on a recorded sample cafe.
 * A frame with this name talks to `DemoClient` and never to the backend.
 */
export const DEMO_FRAME = 'kodapos-demo';

/**
 * Whether the page around this frame lets it show `pathname`. The frame's
 * `data-only` is the one path it stays on; ending in a slash, those below it too.
 */
export function demoAllows(pathname: string): boolean {
  if (!isDemoFrame()) return true;
  const only = (window.frameElement as HTMLElement | null)?.dataset.only;
  if (!only) return true;
  return only.endsWith('/') ? `${pathname}/`.startsWith(only) : pathname === only;
}

/** True inside that frame, and in the customer display it can open. */
export function isDemoFrame(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.parent !== window) return window.name === DEMO_FRAME;
  return window.name === `${DEMO_FRAME}-display` && window.location.pathname === '/display';
}

/**
 * Runs in <head> before anything else, and does nothing outside the frame. The
 * frame shares an origin with the visitor's own register, so it must never read
 * or change what that register keeps on this device: the session, the cashier,
 * or sales waiting to be sent.
 *
 * It does not take the keyboard from the page around it until someone uses it.
 * Until someone clicks in it, the wheel scrolls that page too. It shows no scrollbars,
 * and its lines are a little fainter than in the app.
 * When it is locked to one screen, links to the others do nothing.
 * The clock starts at 14.35 in Jakarta, when the recording was made, so that the
 * sample day is always half way through.
 */
export const DEMO_SCRIPT = `(function(){
var w=window,framed=w.parent!==w;
if(!(framed?w.name==='${DEMO_FRAME}':w.name==='${DEMO_FRAME}-display'&&location.pathname==='/display'))return;
var P='demo:',real=null,memory={};
try{real=w.localStorage}catch(e){}
var language=null;
try{language=real.getItem('kodapos.locale')}catch(e){}
function shelf(prefix){return{
getItem:function(k){try{return real.getItem(prefix+k)}catch(e){return prefix+k in memory?memory[prefix+k]:null}},
setItem:function(k,v){try{real.setItem(prefix+k,String(v))}catch(e){memory[prefix+k]=String(v)}},
removeItem:function(k){try{real.removeItem(prefix+k)}catch(e){delete memory[prefix+k]}},
clear:function(){},key:function(){return null},length:0}}
var local=shelf(P);
try{if(framed)for(var i=real.length-1;i>=0;i--){var k=real.key(i);if(k&&k.indexOf(P)===0)real.removeItem(k)}}catch(e){}
Object.defineProperty(w,'localStorage',{configurable:true,value:local});
Object.defineProperty(w,'sessionStorage',{configurable:true,value:shelf(P+'session:')});
if(language)local.setItem('kodapos.locale',language);
w.addEventListener('storage',function(e){
if(!e.isTrusted)return;
e.stopImmediatePropagation();
if(e.key&&e.key.indexOf(P)===0)w.dispatchEvent(new StorageEvent('storage',{key:e.key.slice(P.length),newValue:e.newValue}));
},true);
if(w.IDBFactory){var open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(n,v){return v===undefined?open.call(this,P+n):open.call(this,P+n,v)}}
var focus=HTMLElement.prototype.focus,used=false;
HTMLElement.prototype.focus=function(o){if(used||!framed)focus.call(this,o)};
['pointerdown','keydown','focusin'].forEach(function(n){w.addEventListener(n,function(e){if(e.isTrusted)used=true},true)});
if(framed){
try{var css=new CSSStyleSheet(),only=w.frameElement.getAttribute('data-only');css.replaceSync((only?'a[href^="/"]:not([href="'+only.replace(/\\/$/,'')+'"],[href^="'+only.replace(/\\/$/,'')+'?"],[href^="'+(only.slice(-1)==='/'?only:only+'?')+'"]){pointer-events:none}':'')+'html{--border:#131313!important;--input:#242424!important}*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important}');document.adoptedStyleSheets=[css]}catch(e){}
var clicked=false;
w.addEventListener('pointerdown',function(e){if(e.isTrusted)clicked=true},true);
w.addEventListener('wheel',function(e){
if(clicked||e.ctrlKey)return;
e.preventDefault();
var unit=e.deltaMode===1?16:e.deltaMode===2?w.innerHeight:1;
w.parent.scrollBy({left:e.deltaX*unit,top:e.deltaY*unit,behavior:'instant'});
},{capture:true,passive:false});
}
var popup=w.open;
w.open=function(u){return String(u)==='/display'?popup.call(w,'/display','${DEMO_FRAME}-display'):null};
var D=Date,D0=864e5,at=7*36e5+35*6e4,t=D.now(),shift=Math.floor((t+7*36e5)/D0)*D0+at-t;
function now(){return D.now()+shift}
w.Date=new Proxy(D,{construct:function(T,a,N){return Reflect.construct(T,a.length?a:[now()],N)},apply:function(){return new D(now()).toString()},get:function(T,p){return p==='now'?now:Reflect.get(T,p)}});
})();`;
