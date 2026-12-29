const $=id=>document.getElementById(id);
const seed=[
{title:'گوشی سامسونگ Galaxy A54',category:'کالای دیجیتال',price:'۱۴٬۵۰۰٬۰۰۰',location:'تهران، صادقیه',description:'گوشی تمیز و سالم، بدون خط و خش. همراه جعبه و لوازم.',icon:'📱'},
{title:'آپارتمان ۸۰ متری، دو خواب',category:'املاک',price:'۴٬۸۰۰٬۰۰۰٬۰۰۰',location:'تهران، تهرانپارس',description:'۸۰ متر، دو خواب، نورگیر و دارای پارکینگ.',icon:'🏠'},
{title:'پژو ۲۰۶ تیپ ۲',category:'وسایل نقلیه',price:'۴۲۰٬۰۰۰٬۰۰۰',location:'کرج، عظیمیه',description:'خودرو در وضعیت مناسب؛ بازدید با هماهنگی.',icon:'🚗'},
{title:'میز کار چوبی',category:'خانه و آشپزخانه',price:'۲٬۲۰۰٬۰۰۰',location:'اصفهان، مرکز شهر',description:'میز کار ساده و محکم، آماده تحویل.',icon:'🪑'},
{title:'دسته بازی بی‌سیم',category:'سرگرمی',price:'۱٬۸۰۰٬۰۰۰',location:'مشهد، احمدآباد',description:'دسته بازی سالم و تست‌شده.',icon:'🎮'},
{title:'طراحی لوگو و پوستر',category:'خدمات',price:'توافقی',location:'آنلاین',description:'طراحی گرافیکی با هماهنگی و ارائه نمونه‌کار.',icon:'🎨'},
{title:'همکاری پاره‌وقت',category:'استخدام',price:'توافقی',location:'شیراز',description:'شرح کار و شرایط پس از گفت‌وگو اعلام می‌شود.',icon:'💼'},
{title:'ساعت مچی',category:'شخصی',price:'۹۵۰٬۰۰۰',location:'تبریز',description:'ساعت سالم و کم‌استفاده.',icon:'⌚'}
];
let ads=[];try{ads=JSON.parse(localStorage.getItem('vexora_ads')||'[]')}catch(e){ads=[]}
let all=[...ads,...seed];let activeCategory='';
function save(){localStorage.setItem('vexora_ads',JSON.stringify(ads))}
function render(){
 const q=$('searchInput').value.trim().toLowerCase(),cat=activeCategory||$('categoryFilter').value;
 const filtered=all.filter(a=>(!cat||a.category===cat)&&(!q||`${a.title} ${a.location} ${a.category} ${a.description}`.toLowerCase().includes(q)));
 $('listingGrid').innerHTML=filtered.map((a,i)=>`<article class="listing" data-index="${all.indexOf(a)}">${a.photo?`<img src="${a.photo}" alt="">`:`<div class="placeholder">${a.icon||'📦'}</div>`}<div class="listing-info"><h3>${escapeHTML(a.title)}</h3><div class="price">${escapeHTML(a.price||'توافقی')} ${a.price&&a.price!=='توافقی'?'تومان':''}</div><div class="meta"><span>${escapeHTML(a.location)}</span><span>${escapeHTML(a.category)}</span></div></div></article>`).join('');
 $('resultCount').textContent=`${filtered.length} آگهی`; $('emptyState').hidden=filtered.length>0;
 document.querySelectorAll('.listing').forEach(el=>el.addEventListener('click',()=>showDetail(all[+el.dataset.index])));
}
function escapeHTML(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function showModal(id){$(id).classList.add('show');$(id).setAttribute('aria-hidden','false')}
function hideModal(id){$(id).classList.remove('show');$(id).setAttribute('aria-hidden','true')}
$('openAd').onclick=()=>$('loginBtn').blur()||showModal('adModal');
$('closeAd').onclick=()=>hideModal('adModal');$('closeDetail').onclick=()=>hideModal('detailModal');
$('searchBtn').onclick=()=>{activeCategory='';render();$('listings').scrollIntoView({behavior:'smooth'})};
$('searchInput').addEventListener('input',()=>{activeCategory='';render()});
$('categoryFilter').onchange=()=>{activeCategory='';render()};
document.querySelectorAll('.cat').forEach(b=>b.onclick=()=>{activeCategory=activeCategory===b.dataset.cat?'':b.dataset.cat;$('categoryFilter').value='';document.querySelectorAll('.cat').forEach(x=>x.classList.toggle('active',x===b&&!!activeCategory));render();$('listings').scrollIntoView({behavior:'smooth'})});
$('loginBtn').onclick=()=>alert('ورود و ساخت حساب کاربری در نسخه بعدی اضافه می‌شود.');
function showDetail(a){$('detailContent').innerHTML=`<p class="eyebrow">${escapeHTML(a.category)}</p><h2>${escapeHTML(a.title)}</h2>${a.photo?`<img class="detail-image" src="${a.photo}">`:`<div class="placeholder detail-image">${a.icon||'📦'}</div>`}<div class="price">${escapeHTML(a.price||'توافقی')} ${a.price&&a.price!=='توافقی'?'تومان':''}</div><p class="meta">${escapeHTML(a.location)}</p><p class="detail-text">${escapeHTML(a.description)}</p><div class="detail-actions"><button class="primary" onclick="alert('تماس واقعی در نسخه دارای سرور فعال می‌شود.')">نمایش اطلاعات تماس</button><button class="outline" onclick="alert('گفت‌وگو در نسخه بعدی اضافه می‌شود.')">گفت‌وگو</button></div>`;showModal('detailModal')}
$('adForm').onsubmit=async e=>{e.preventDefault();const file=$('adPhoto').files[0];let photo='';if(file){if(file.size>1200000){alert('حجم عکس باید کمتر از ۱٫۲ مگابایت باشد.');return}photo=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}
const a={title:$('adTitle').value.trim(),category:$('adCategory').value,price:$('adPrice').value.trim().replace(/\B(?=(\d{3})+(?!\d))/g,'٬'),location:$('adLocation').value.trim(),description:$('adDescription').value.trim(),photo,icon:'📦'};
ads.unshift(a);all=[...ads,...seed];save();e.target.reset();hideModal('adModal');render();$('listings').scrollIntoView({behavior:'smooth'});alert('آگهی در این مرورگر ذخیره شد. برای نمایش عمومی باید سرور راه‌اندازی شود.')};
['adModal','detailModal'].forEach(id=>$(id).addEventListener('click',e=>{if(e.target===$(id))hideModal(id)}));
render();
