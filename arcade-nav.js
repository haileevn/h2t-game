(()=>{
 const admin=document.getElementById('adminMenu'), utility=document.getElementById('settingsMenu');
 let sequence=0,owner=null;
 function apply(user){const tools=document.getElementById('adminNav'),login=document.getElementById('accountNav'),logout=document.getElementById('logoutNav');admin.hidden=false;if(tools)tools.hidden=user?.role!=='admin';if(login)login.hidden=!!user;if(logout)logout.hidden=!user;const next=user?.id??null;if(owner!==next){owner=next;admin.open=false;window.H2TCloudSave?.clear();}window.dispatchEvent(new CustomEvent("h2t-account",{detail:user}));}
 function setUser(user){sequence++;apply(user);}
 async function refresh(){const id=++sequence;try{const r=await fetch('/api/me',{cache:'no-store',credentials:'same-origin'});const user=r.ok?await r.json():null;if(id===sequence)apply(user);return user;}catch{if(id===sequence)apply(null);return null;}}
 window.H2TNav={setUser,refresh,owner:()=>owner};
 document.getElementById('homeNav').onclick=()=>{filter='All';tab='All';page=1;$('search').value='';render();window.scrollTo({top:0,behavior:'smooth'});};
 for(const menu of [admin,utility]){menu.addEventListener('toggle',()=>{if(menu.open)(menu===admin?utility:admin).open=false});menu.addEventListener('click',e=>{if(e.target.closest('button'))menu.open=false});}
 document.addEventListener('click',e=>{for(const menu of [admin,utility])if(!menu.contains(e.target))menu.open=false;});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){admin.open=false;utility.open=false;}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 window.addEventListener('focus',refresh);
 document.addEventListener('DOMContentLoaded',()=>{const nav=document.getElementById('publicNav');for(const label of ['🕹 Bộ sưu tập','🔎 Khám phá','🎮 Online']){const b=[...nav.children].find(n=>n.textContent===label);if(b)nav.append(b)}const tools=document.getElementById('adminNav');const groups=[['Hệ thống',/Dashboard|Thống kê|Multiplayer/,'admin'],['Kho game',/ROM|kho|Scanner|Admin/,'library'],['Hình ảnh & metadata',/Artwork|Metadata|Ảnh nền/,'collection']];const items=[...tools.querySelectorAll('button')];for(const [title,pattern,icon] of groups){const section=document.createElement('div');section.className='admin-group';const heading=document.createElement('small');heading.textContent=title;section.append(heading);for(const b of items.filter(b=>!b.dataset.grouped&&pattern.test(b.textContent))){b.dataset.grouped='1';b.dataset.icon=icon;b.textContent=b.textContent.replace(/^[^\p{L}\p{N}]+/u,'');section.append(b)}if(section.children.length>1)tools.append(section)}for(const b of nav.querySelectorAll("button")){const entry=[["☁ Kho server","server"],["🕹 Bộ sưu tập","collection"],["🔎 Khám phá","discover"],["🎮 Online","online"],["👤 Tài khoản","account"]].find(([label])=>b.textContent===label);if(entry){b.dataset.icon=entry[1];b.textContent=entry[0].slice(entry[0].indexOf(" ")+1)}}refresh();});
})();
