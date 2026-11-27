// Remote Play uses a single host emulator; guest never loads a ROM.
import './native-core.js';
export const onlineSystems=Object.freeze(['NES','SNES','PS1']);
export function onlineProfile(system){return onlineSystems.includes(system)?globalThis.H2TNative.profile(system):null}
export const keys=['up','down','left','right','a','b','start','select'];
export function onlineKeys(system){return Object.keys(onlineProfile(system)?.map||{})}
export function onlineBindings(system){const ps=system==='PS1', sn=system==='SNES';return {keyboard:{ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyZ:ps?'cross':'b',KeyX:ps?'circle':'a',Enter:'start',ShiftRight:'select',ShiftLeft:'select',...(ps?{KeyA:'square',KeyS:'triangle',KeyQ:'l1',KeyW:'r1',Digit1:'l2',Digit2:'r2'}:sn?{KeyA:'y',KeyS:'x',KeyQ:'l',KeyW:'r'}:{})},pad:[['up',12,1,-1],['down',13,1,1],['left',14,0,-1],['right',15,0,1],[ps?'cross':'b',0],[ps?'circle':'a',1],['select',8],['start',9],...(ps?[['square',2],['triangle',3],['l1',4],['r1',5],['l2',6],['r2',7]]:sn?[['y',2],['x',3],['l',4],['r',5]]:[])]}}
export function remoteInput(m,last=-1,allowed=keys){return m&&m.type==='input'&&allowed.includes(m.key)&&typeof m.down==='boolean'&&Number.isSafeInteger(m.seq)&&m.seq>last;}
export function inputReceiver(send,allowed=keys){let last=-1;const held=new Set();function set(key,down){if(down&&!held.has(key)){send(key,true);held.add(key)}else if(!down&&held.has(key)){send(key,false);held.delete(key)}}function clear(){for(const key of [...held])set(key,false)}return {receive(m){if(!remoteInput(m,last,allowed))return false;last=m.seq;set(m.key,m.down);return true},snapshot(m){if(m?.type!=='state'||!Number.isSafeInteger(m.seq)||m.seq<=last||!Array.isArray(m.pressed)||m.pressed.length>allowed.length||m.pressed.some(k=>!allowed.includes(k)))return false;last=m.seq;for(const key of allowed)set(key,m.pressed.includes(key));return true},clear,reset(){clear();last=-1}}}

// Capture only the emulator iframe's Web Audio output, never microphone audio.
export function installAudioTap(win){
 const proto=win.AudioNode?.prototype;if(!proto||win.H2TAudioTap)return;
 const original=proto.connect, disconnect=proto.disconnect, taps=new Map();
 win.H2TAudioTap={tracks(){return [...taps].reverse().filter(([ctx])=>ctx.state==='running').slice(0,1).flatMap(([,tap])=>tap.destination.stream.getAudioTracks().filter(t=>t.readyState==='live').map(t=>t.clone()));}};
 proto.connect=function(...args){const result=original.apply(this,args);const ctx=this.context;if(ctx&&args[0]===ctx.destination&&typeof ctx.createMediaStreamDestination==='function'){try{let tap=taps.get(ctx);if(!tap){tap={destination:ctx.createMediaStreamDestination(),nodes:new Map()};taps.set(ctx,tap)}const output=args[1]??0;let outputs=tap.nodes.get(this);if(!outputs){outputs=new Set();tap.nodes.set(this,outputs)}if(!outputs.has(output)){original.call(this,tap.destination,output,0);outputs.add(output)}}catch{}}return result};
 proto.disconnect=function(...args){const result=disconnect.apply(this,args);const ctx=this.context,tap=taps.get(ctx),outputs=tap?.nodes.get(this);if(outputs&&(args.length===0||args[0]===ctx.destination||typeof args[0]==='number')){for(const output of [...outputs]){if(args.length===0||args[0]===ctx.destination&&(args.length<2||args[1]===output)||args[0]===output){try{if(args.length)disconnect.call(this,tap.destination,output,0)}catch{}outputs.delete(output)}}if(!outputs.size)tap.nodes.delete(this)}return result};
}
export function connectionMetrics(reports,previous){let pair,video;for(const r of reports.values()){if(r.type==='transport'&&r.selectedCandidatePairId)pair=reports.get(r.selectedCandidatePairId);if(r.type==='inbound-rtp'&&(r.kind||r.mediaType)==='video'&&!r.isRemote)video=r}const sample=video?{bytes:video.bytesReceived,time:video.timestamp}:null;return {sample,rtt:Number.isFinite(pair?.currentRoundTripTime)?Math.round(pair.currentRoundTripTime*1000):null,fps:Number.isFinite(video?.framesPerSecond)?video.framesPerSecond:null,kbps:sample&&previous&&sample.time>previous.time&&sample.bytes>=previous.bytes?Math.round((sample.bytes-previous.bytes)*8/(sample.time-previous.time)):null};}

// Host-side congestion signals; unavailable statistics remain null.
export function streamingMetrics(reports,host=false){
 let pair,video,remote;
 for(const r of reports.values()){
  if(r.type==='transport'&&r.selectedCandidatePairId)pair=reports.get(r.selectedCandidatePairId);
  if(r.type===(host?'outbound-rtp':'inbound-rtp')&&(r.kind||r.mediaType)==='video'&&!r.isRemote)video=r;
 }
 if(host&&video?.remoteId)remote=reports.get(video.remoteId);
 const finite=v=>Number.isFinite(v)&&v>=0?v:null;
 const ms=v=>finite(v)===null?null:Math.round(v*1000);
 const local=reports.get(pair?.localCandidateId)?.candidateType,other=reports.get(pair?.remoteCandidateId)?.candidateType;
 return {available:finite(pair?.availableOutgoingBitrate),rtt:ms(pair?.currentRoundTripTime),jitter:ms((host?remote:video)?.jitter),loss:host&&finite(remote?.fractionLost)!==null?Math.min(1,remote.fractionLost):null,fps:finite(video?.framesPerSecond),relay:local==='relay'||other==='relay'?true:local&&other?false:null};
}
export function adaptiveBitrate(){let target=4000000,bad=0,good=0;return {reset(){target=4000000;bad=good=0;return target},sample(m){
 const weak=(m.available!=null&&m.available<target*1.15)||(m.rtt!=null&&m.rtt>250)||(m.loss!=null&&m.loss>.05);
 const strong=m.available!=null&&m.available>target*1.6&&m.rtt!=null&&m.rtt<150&&(m.loss==null||m.loss<.02);
 bad=weak?bad+1:0;good=!weak&&strong?good+1:0;
 if(bad>=2){target=Math.max(1000000,Math.round(target*.7/250000)*250000);bad=good=0}
 else if(good>=5){target=Math.min(8000000,target+500000);bad=good=0}
 return target;
 }};}
