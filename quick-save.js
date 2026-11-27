/* Experimental EmulatorJS adapter. Never assume an API is present. */
export const MAX_STATE=8*1024*1024;
export function stateBytes(value){
 const b=Object.prototype.toString.call(value)==='[object ArrayBuffer]'?new Uint8Array(value):ArrayBuffer.isView(value)?new Uint8Array(value.buffer,value.byteOffset,value.byteLength):null;
 if(!b||!b.byteLength||b.byteLength>MAX_STATE)throw Error('Save State không hợp lệ hoặc vượt 8 MiB');return new Uint8Array(b);
}
export function stateKey(hash,core,engine){if(!/^[a-f0-9]{64}$/.test(hash)||!core||!engine)throw Error('Thiếu định danh ROM/core/engine');return JSON.stringify([hash,core,engine]);}
export function adapter(win){const gm=win?.EJS_emulator?.gameManager;if(!gm||(typeof gm.supportsStates==='function'&&!gm.supportsStates())||typeof gm.getState!=='function'||typeof gm.loadState!=='function')return null;return {async capture(){return stateBytes(await gm.getState())},async restore(bytes){await gm.loadState(stateBytes(bytes))},async preview(){if(typeof gm.screenshot!=='function')return null;let timer;try{const raw=await Promise.race([Promise.resolve().then(()=>gm.screenshot()),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),1500)})]);return pngPreview(raw)}catch{return null}finally{clearTimeout(timer)}}};}
export function openStore(indexedDB){return new Promise((resolve,reject)=>{const r=indexedDB.open('h2t-quick-save',1);r.onupgradeneeded=()=>r.result.createObjectStore('states',{keyPath:'key'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});}
export async function storeOp(db,mode,fn){return new Promise((resolve,reject)=>{const tx=db.transaction('states',mode);const r=fn(tx.objectStore('states'));tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error||Error('Giao dịch bị hủy'));tx.onerror=()=>reject(tx.error)});}

export function pngPreview(raw){if(!raw)return null;try{const b=stateBytes(raw);if(b.length<8||b.length>1024*1024||![137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v))return null;return b}catch{return null}}
export function slotKey(key,slot){if(!Number.isInteger(slot)||slot<1||slot>5)throw Error('Slot không hợp lệ');return slot===1?key:JSON.stringify([key,slot]);}
