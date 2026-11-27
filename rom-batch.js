(function(root){
const map={nes:'NES',sfc:'SNES',smc:'SNES',gba:'GBA',gb:'GB',gbc:'GBC',n64:'N64',z64:'N64',v64:'N64',nds:'NDS',md:'Mega Drive',gen:'Mega Drive',bin:'PS1',iso:'PS1',chd:'PS1',pbp:'PS1',zip:'Arcade'};
function detect(name){return map[String(name).split('.').pop().toLowerCase()]||null}
async function processBatch(items,upload,publish,notify=()=>{}){for(const item of items){if(!item.system){item.status='Không hỗ trợ';notify(item);continue}try{item.status='Đang upload';notify(item);const result=await upload(item,p=>{item.progress=p;notify(item)});item.id=result.id;item.progress=100;item.status='Đã lưu (ẩn)';notify(item);if(item.publish){try{await publish(item.id);item.status='Đã xuất bản'}catch(e){item.status='Đã lưu, lỗi xuất bản: '+e.message}}}catch(e){item.status='Lỗi: '+e.message}notify(item)}}
root.H2TROMBatch={detect,processBatch};if(typeof module!=='undefined')module.exports=root.H2TROMBatch;
})(globalThis);
