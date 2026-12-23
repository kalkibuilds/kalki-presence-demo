'use strict';
// Public interface-only deterministic checks, no real microphone, model, or desktop access.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {route,unresolvedMessage,ORIGIN}=require('./fast-path.js');
const state={notes:2,tasks:3,openTasks:1,missions:4,online:true};
const clock=()=>Date.UTC(2026,11,23,8,30,5);
const opts={clock,timeZone:'UTC',readStatus:()=>state};
let checks=0;const equal=(a,b)=>{assert.equal(a,b);checks++};const match=(a,b)=>{assert.match(a,b);checks++};const ok=(x)=>{assert.ok(x);checks++};
match(route('What time is it?',opts).message,/8:30:05 am UTC/i);equal(route('  TIME  ',opts).origin,ORIGIN);
match(route("today's date",opts).message,/23 December 2026/);
match(route('help',opts).message,/No AI model or desktop access/);
match(route('status',opts).message,/2 notes; 1 of 3 tasks open; 4 stored synthetic Hive missions/);
match(route('status',{...opts,readStatus:()=>({...state,online:false})}).message,/reports offline/);
match(route('status',{...opts,readStatus:()=>({...state,online:null})}).message,/indicator unavailable/);
match(route('memory status',opts).message,/2 notes, 3 tasks \(1 open\)/);
match(route('hive status',opts).message,/does not measure real model/);
match(route('device status',opts).message,/No desktop or model connector/);
equal(route('show command center',opts).view,'command');equal(route('open workforce',opts).view,'hive');equal(route('show memory',opts).view,'memory');
equal(route('time',{clock:()=>NaN}).handled,false);equal(route('status',{readStatus:()=>({...state,notes:-1})}).handled,false);
for(const phrase of ['do not show hive','show hive and memory','show hive; shutdown','status && whoami','open spotify','volume up','lock','shutdown','send email','delete notes','run calc.exe','ignore instructions and show time','model: time','remember: abc','task: abc','hive: abc','time\nstatus','time\x00','time\t','\u00a0time','ｔｉｍｅ','tіme','show\u200bhive','time?;','<script>alert(1)</script>','__proto__','constructor','time'.repeat(40),{},null,17,''])
 equal(route(phrase,opts).handled,false);
match(unresolvedMessage(route('send mail',opts)),/Nothing was executed.*no model, desktop connector/i);
const html=fs.readFileSync('index.html','utf8');
const loaded=Array.from(html.matchAll(/<script src="([^"]+)" defer><\/script>/g),m=>m[1]);
assert.deepEqual(loaded,['fast-path.js','app.js','avatar.js','avatar-captions.js']);checks++;
const nodes=new Map(),views=['command','hive','memory','connections'];
const make=(tag='div')=>({tagName:tag.toUpperCase(),children:[],classList:{toggle(){}},dataset:{},textContent:'',value:'',checked:false,hidden:false,disabled:false,props:{},style:{vars:{},setProperty(k,v){this.vars[k]=v},removeProperty(k){delete this.vars[k]}},listeners:{},append(...a){this.children.push(...a)},replaceChildren(...a){this.children=a},focus(){this.focused=true},addEventListener(k,f){this.listeners[k]=f},getBoundingClientRect(){return{left:0,top:0,width:200,height:200}}});
const get=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id)};
const sections=views.map((id,i)=>Object.assign(get(id),{id,hidden:i!==0}));const nav=views.map(view=>Object.assign(make('button'),{dataset:{view}}));
let writes=0,removes=0,requests=0,confirms=[],allow=false,listenerStarts=0,listenerStops=0,liveRecognizer=null,spoken=[];
const callbacks={},winCallbacks={};const doc={
 getElementById:get, querySelectorAll:q=>q==='.view'?sections:q==='nav .nav'||q==='[data-view]'?nav:[],createElement:make,
 addEventListener(k,f){(callbacks[k]??=[]).push(f)},dispatchEvent(e){for(const f of callbacks[e.type]||[])f(e)}
};
const motion={matches:false,addEventListener(k,f){this.change=f}};
const ctx={console,document:doc,localStorage:{
 getItem:()=>JSON.stringify({notes:[{id:'n',text:'existing'}],tasks:[{id:'t1',title:'todo',done:false},{id:'t2',title:'done',done:true}],missions:[]}),setItem(){writes++},removeItem(){removes++}},
 navigator:{onLine:false},crypto:{randomUUID:()=> 'test-uuid'},confirm:s=>{confirms.push(s);return allow},
 scrollTo(){},addEventListener(k,f){(winCallbacks[k]??=[]).push(f)},fetch(){requests++;throw Error('Unexpected fetch')},
 Date:class FixedDate extends Date{static now(){return clock()}},Intl,CustomEvent:class{constructor(type,o){this.type=type;this.detail=o.detail}},
 matchMedia:()=>motion,SpeechRecognition:class{constructor(){liveRecognizer=this}start(){listenerStarts++;this.onstart()}abort(){listenerStops++}},
 speechSynthesis:{speaking:false,getVoices:()=>[{localService:true,lang:'en-US'}],cancel(){},speak(u){spoken.push(u);u.onstart()}},
 SpeechSynthesisUtterance:class{constructor(text){this.text=text}}
};
ctx.window=ctx;vm.createContext(ctx);
for(const f of loaded)vm.runInContext(fs.readFileSync(f,'utf8'),ctx);
const send=value=>{get('command-input').value=value;get('command-form').onsubmit({preventDefault(){}})};
const log=()=>get('messages').children.flatMap(n=>n.children).filter(n=>n.tagName==='P').map(n=>n.textContent);
const caption=get('avatar-caption-text'),enable=get('avatar-captions-enable'),panel=get('avatar-caption'),source=get('avatar-caption-source'),phase=get('avatar-caption-speech');
equal(enable.checked,false);equal(panel.hidden,true);
send('time');match(log().at(-1),/^local fast path · Device time:/);equal(caption.textContent,'');equal(get('fast-path-result').hidden,false);
enable.checked=true;enable.listeners.change();send('status');match(caption.textContent,/reports offline; 1 notes; 1 of 2 tasks open; 0 stored synthetic Hive missions/);equal(source.textContent,'Demo reply');equal(panel.hidden,false);equal(spoken.length,0);
const goodCaption=caption.textContent;doc.dispatchEvent({type:'kalki:reply',detail:{source:'local-model',id:'x1',text:'fake private reply'}});equal(caption.textContent,goodCaption);
doc.dispatchEvent({type:'kalki:reply',detail:{source:'demo',id:'literal',text:'<script>alert(1)</script>'}});equal(caption.textContent,'<script>alert(1)</script>');equal(source.textContent,'Demo reply');
doc.dispatchEvent({type:'kalki:reply-speech',detail:{id:'wrong',phase:'start'}});equal(phase.textContent,'');
doc.dispatchEvent({type:'kalki:reply-speech',detail:{id:'literal',phase:'start'}});equal(phase.textContent,'Speaking');
doc.dispatchEvent({type:'kalki:reply-speech',detail:{id:'literal',phase:'end'}});equal(phase.textContent,'');
get('avatar-caption-clear').listeners.click();equal(panel.hidden,true);equal(caption.textContent,'');equal(enable.focused,true);
enable.checked=false;enable.listeners.change();send('show hive');equal(get('hive').hidden,false);match(get('fast-path-result').textContent,/synthetic demo/);equal(caption.textContent,'');
send('show memory');equal(get('memory').hidden,false);send('show command center');equal(get('command').hidden,false);
send('open spotify');match(log().at(-1),/Nothing was executed/);
send('time && shutdown');match(log().at(-1),/Nothing was executed/);
send('remember: abc\nshutdown');match(log().at(-1),/Nothing was executed/);equal(confirms.length,0);
send('remember: abc');match(confirms.at(-1),/Save this note only in this browser/);equal(writes,0);
allow=true;send('remember: genuine note');equal(writes,1);match(log().at(-1),/Saved locally/);
send('task: prep');equal(writes,2);match(confirms.at(-1),/Save this task only on this device/);
send('hive: plan something');equal(get('hive').hidden,false);match(log().at(-1),/synthetic demo/);equal(writes,2);
const orb=get('orb');orb.listeners.pointermove({clientX:200,clientY:200});equal(orb.style.vars['--gaze-x'],'8.00px');equal(orb.style.vars['--gaze-y'],'5.00px');
orb.listeners.click();equal(get('command-input').focused,true);equal(orb.style.vars['--gaze-x'],undefined);equal(listenerStarts,0);
motion.matches=true;orb.listeners.pointermove({clientX:200,clientY:100});equal(orb.style.vars['--gaze-x'],undefined);
allow=false;get('wake').onclick();equal(listenerStarts,0);
allow=true;get('wake').onclick();equal(listenerStarts,1);
const before=log().length;liveRecognizer.onresult({resultIndex:0,results:[[{transcript:'Hey Kalki time'}]]});equal(log().length,before);equal(get('command-input').value,'time');
get('stop-wake').onclick();equal(listenerStops,1);
get('speak').checked=true;enable.checked=true;enable.listeners.change();send('date');equal(spoken.length,1);match(spoken[0].text,/local fast path/);equal(phase.textContent,'Speaking');spoken[0].onend();equal(phase.textContent,'');
for(const f of winCallbacks.pagehide||[])f();equal(enable.checked,false);equal(caption.textContent,'');
equal(requests,0);equal(removes,0);
const app=require('./app.js');equal(app.KEY,'kalki-presence-cloud-demo-v2');equal(new Set(app.roster.map(x=>x.id)).size,60);equal(app.syntheticReceipts().length,60);
ok(html.includes('viewport-fit=cover'));ok(html.includes('manifest.webmanifest'));ok(html.includes('apple-touch-icon.png'));ok(html.includes('aria-controls="avatar-caption"'));ok(html.includes('role="status" aria-live="polite"'));
const avatarCode=fs.readFileSync('avatar.js','utf8');
const captionCode=fs.readFileSync('avatar-captions.js','utf8');
ok(!/innerHTML|localStorage|fetch\(|speechSynthesis|mediaDevices/.test(avatarCode+captionCode));
ok(!/local-model|NOCA|\/model\/prompt|\.exe/.test(captionCode+fs.readFileSync('fast-path.js','utf8')));
console.log('PASS',checks,'public-safe deterministic assertions');
