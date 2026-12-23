'use strict';
/* Original local-only deterministic command router. No model, network, persistence or OS capability. */
(function(root,factory){
 const api=factory();
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
 else if(root)Object.defineProperty(root,'PresenceFastPath',{value:api,writable:false,configurable:false});
})(typeof window==='undefined'?null:window,function(){
 const aliases=new Map();
 function add(intent,phrases){for(const phrase of phrases){if(aliases.has(phrase))throw Error('Duplicate alias');aliases.set(phrase,intent);}}
 add('time',['time','show time','current time','what time is it','what time is it?']);
 add('date',['date','show date','today','today\'s date','what is today\'s date','what is today\'s date?']);
 add('help',['help','show help','what can you do','what can you do?']);
 add('status',['status','presence status','show status']);
 add('device-status',['device status','device status?']);
 add('memory-status',['memory status','what do you remember','what do you remember?']);
 add('hive-status',['hive status','hive status?']);
 add('command',['show command center','open command center','command center']);
 add('hive',['show hive','show workforce','open hive','open workforce']);
 add('memory',['show memory','open memory','show tasks','open tasks']);
 const ORIGIN='local fast path';
 const unresolved=(reason='not-allowlisted')=>Object.freeze({handled:false,reason,origin:null});
 const resolved=(intent,message,view=null)=>Object.freeze({handled:true,origin:ORIGIN,intent,message,view});
 function normalize(x){
  // Deliberately reject hidden control characters, unicode confusables, and compound instructions.
  // Only these exact printable ASCII phrases are supported, with ASCII outer spaces and case folding.
  if(typeof x!=='string'||x.length>120||!/^[\x20-\x7e]+$/.test(x))return null;
  return x.replace(/^ +| +$/g,'').toLowerCase();
 }
 function n(x,max){return Number.isSafeInteger(x)&&x>=0&&x<=max?x:null;}
 function snapshot(s){
  if(!s||typeof s!=='object')return null;
  const notes=n(s.notes,100),tasks=n(s.tasks,100),openTasks=n(s.openTasks,100),missions=n(s.missions,30);
  if(notes===null||tasks===null||openTasks===null||missions===null||openTasks>tasks||!(s.online===true||s.online===false||s.online===null))return null;
  return {notes,tasks,openTasks,missions,online:s.online};
 }
 function route(input,{clock=()=>Date.now(),timeZone,readStatus=()=>null}={}){
  const phrase=normalize(input);if(phrase===null||!aliases.has(phrase))return unresolved();
  const intent=aliases.get(phrase);
  if(intent==='time'||intent==='date'){
   try {
    const ms=clock();
    if(typeof ms!=='number'||!Number.isFinite(ms))return unresolved('clock-unavailable');
    const d=new Date(ms);
    const opt=intent==='time'?{hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'}:{weekday:'long',day:'numeric',month:'long',year:'numeric'};
    if(typeof timeZone==='string')opt.timeZone=timeZone;
    const formatted=new Intl.DateTimeFormat('en-IN',opt).format(d);
    return resolved(intent,(intent==='time'?'Device time: ':'Device date: ')+formatted+'.');
   }catch{return unresolved('clock-unavailable');}
  }
  if(intent==='help')return resolved(intent,'Try time, date, status, device status, memory status, hive status, show command center, show hive, or show memory. Note/task saving and synthetic Hive dispatch keep their own confirmations. No AI model or desktop access exists in this public demo.');
  if(intent==='command'||intent==='hive'||intent==='memory'){
   const name={command:'command center',hive:'workforce (synthetic demo)',memory:'memory and tasks'}[intent];
   return resolved(intent,'Showing the '+name+' view. No external action was taken.',intent);
  }
  if(intent==='device-status')return resolved(intent,'No desktop or model connector is included in this public demo. No computer action is authorized.');
  let s;
  try{s=snapshot(readStatus());}catch{return unresolved('snapshot-unavailable');}
  if(!s)return unresolved('snapshot-unavailable');
  if(intent==='memory-status')return resolved(intent,`Local browser memory: ${s.notes} notes, ${s.tasks} tasks (${s.openTasks} open). Open Memory to review the data. No notes were changed.`);
  if(intent==='hive-status')return resolved(intent,`Stored synthetic Hive missions: ${s.missions}. This browser status does not measure real model or agent execution.`);
  if(intent==='status'){
   const net=s.online===true?'browser reports online (not a reachability test)':s.online===false?'browser reports offline':'network indicator unavailable';
   return resolved(intent,`Presence local UI: ${net}; ${s.notes} notes; ${s.openTasks} of ${s.tasks} tasks open; ${s.missions} stored synthetic Hive missions. No model, external action, or desktop connector was queried.`);
  }
  return unresolved();
 }
 function unresolvedMessage(result){
  const reason=result&&result.reason;
  const prefix=reason==='clock-unavailable'?'Device clock unavailable.':reason==='snapshot-unavailable'?'Local status snapshot unavailable.':'That request is not an exact supported local command.';
  return prefix+' Nothing was executed. Try Help for the supported local demo commands. There is no model, desktop connector, or action forwarding in this public demo.';
 }
 return Object.freeze({ORIGIN,route,unresolvedMessage});
});
