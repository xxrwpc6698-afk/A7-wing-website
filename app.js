const films=[
 {title:'أفق وردي',genre:'دراما',year:'2025',desc:'حكاية دافئة عن الأمل والبدايات الجديدة.',color:'linear-gradient(135deg,#b76e86,#513444)'},
 {title:'خط المواجهة',genre:'أكشن',year:'2024',desc:'رحلة مليئة بالتحديات والقرارات الصعبة.',color:'linear-gradient(135deg,#a65f66,#35252f)'},
 {title:'ما وراء النجوم',genre:'خيال',year:'2025',desc:'رحلة خيالية إلى عوالم بعيدة.',color:'linear-gradient(135deg,#7b6a9d,#342a49)'},
 {title:'أسرار المحيط',genre:'وثائقي',year:'2023',desc:'اكتشف جمال العالم تحت سطح الماء.',color:'linear-gradient(135deg,#5b9298,#253f4b)'},
 {title:'المدينة الهادئة',genre:'دراما',year:'2024',desc:'تفاصيل صغيرة تغيّر حياة مدينة كاملة.',color:'linear-gradient(135deg,#bd8a78,#65434a)'},
 {title:'الطريق الأخير',genre:'أكشن',year:'2025',desc:'مغامرة مشوقة نحو هدف لا رجعة عنه.',color:'linear-gradient(135deg,#965c72,#392936)'},
 {title:'بوابة الزمن',genre:'خيال',year:'2022',desc:'ماذا لو استطعت زيارة لحظة من الماضي؟',color:'linear-gradient(135deg,#8874a5,#40334d)'},
 {title:'كوكبنا الأزرق',genre:'وثائقي',year:'2024',desc:'مشاهد من الطبيعة والحياة البرية.',color:'linear-gradient(135deg,#58949a,#253e48)'}
];
let active='الكل';const cards=document.getElementById('cards'),search=document.getElementById('search');
function draw(){const q=search.value.trim().toLowerCase();const result=films.filter(f=>(active==='الكل'||f.genre===active)&&(f.title.toLowerCase().includes(q)||f.genre.toLowerCase().includes(q)));cards.innerHTML=result.map(f=>`<article class="card"><div class="cover" style="--cover:${f.color}"><span class="tag">${f.genre}</span><b>${f.title}</b></div><div class="card-info"><strong>${f.title}</strong><p>${f.year} · ${f.desc}</p><button data-title="${f.title}">التفاصيل والتشغيل　←</button></div></article>`).join('')||'<p>ما لقينا نتائج مطابقة. جرّب كلمة ثانية.</p>'}
document.getElementById('filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;active=b.dataset.filter;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));draw()});
search.addEventListener('input',draw);
const modal=document.getElementById('modal');cards.addEventListener('click',e=>{const b=e.target.closest('[data-title]');if(!b)return;const f=films.find(x=>x.title===b.dataset.title);document.getElementById('modalTitle').textContent=f.title;document.getElementById('modalHeading').textContent=f.title;document.getElementById('modalDesc').textContent=f.desc;modal.classList.add('open')});
function close(){modal.classList.remove('open')}document.getElementById('close').onclick=close;modal.addEventListener('click',e=>{if(e.target===modal)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});draw();
