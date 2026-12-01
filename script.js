// 作品・プロフィール情報はPages CMSから編集できます。
const palette = ["#b9c6c0","#d8cfc2","#b7c5d8","#d6d8c8","#c7bfc9","#d7c7b9"];
const grid = document.querySelector("#work-grid");
const pgrid = document.querySelector("#personal-grid");
const dialog = document.querySelector("#work-dialog");
const dialogContent = document.querySelector("#dialog-content");

function setText(id, value, multiline=false) {
  const el = document.getElementById(id);
  if (!el || value == null) return;
  if (multiline) el.innerHTML = String(value).split("\n").map(escapeHtml).join("<br>");
  else el.textContent = value;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function applySite(site) {
  setText("site-portfolio-label",site.portfolio_label);
  setText("site-name",site.name);
  setText("site-role",site.role);
  setText("site-bio",site.bio,true);
  setText("site-tools-heading",site.tools_heading);
  setText("site-tools-line1",site.tools_line1);
  setText("site-tools-line2",site.tools_line2);
  setText("site-visual-caption",site.visual_caption);
  setText("site-visual-year",site.visual_year);
  setText("site-visual-note",site.visual_note,true);
  setText("site-works-eyebrow",site.works_eyebrow);
  setText("site-works-description",site.works_description);
  setText("site-personal-eyebrow",site.personal_eyebrow);
  setText("site-personal-title",site.personal_title);
  setText("site-personal-description",site.personal_description);
  setText("site-contact-eyebrow",site.contact_eyebrow);
  setText("site-contact-title",site.contact_title);
  setText("site-contact-message",site.contact_message);
  setText("site-footer-year",site.footer_year);
  const email=document.getElementById("site-email");
  if(email && site.email){email.textContent=site.email+" ↗";email.href="mailto:"+site.email;}
  const urls={x:site.x_url,instagram:site.instagram_url};
  document.querySelectorAll("[data-social]").forEach(a=>a.href=urls[a.dataset.social]||"#");
}
function makeThumb(item, i, defaultLayout) {
  const thumb=document.createElement("div");
  const isSquare = item.layout ? item.layout==="square" : (item.category==="illustration" || defaultLayout==="square");
  thumb.className="thumb "+(isSquare?"thumb-square":"thumb-wide");
  if(item.image){
    const img=document.createElement("img");
    img.src=item.image;img.alt=item.title||"作品画像";
    img.style.objectPosition=item.image_position||"center";
    thumb.appendChild(img);
  }else{
    thumb.style.background=`linear-gradient(135deg, ${palette[i%palette.length]}, #f0efeb)`;
    const mark=document.createElement("span");mark.className="placeholder-mark";mark.textContent="mol";thumb.appendChild(mark);
  }
  return thumb;
}
function openDetails(item) {
  dialogContent.replaceChildren();
  if(item.image){
    const img=document.createElement("img");img.src=item.image;img.alt=item.title||"";
    img.style.objectPosition=item.image_position||"center";dialogContent.appendChild(img);
  }
  const h=document.createElement("h3");h.textContent=item.title||"Untitled";
  const meta=document.createElement("p");meta.textContent=[item.artist,item.year,item.type].filter(Boolean).join(" / ");
  const desc=document.createElement("p");desc.textContent=item.description||item.note||"";
  const roles=document.createElement("p");roles.textContent=item.roles?`担当範囲：${Array.isArray(item.roles)?item.roles.join("・"):item.roles}`:"";
  dialogContent.append(h,meta,desc,roles);
  if(item.video_url){
    const a=document.createElement("a");a.href=item.video_url;a.target="_blank";a.rel="noopener";
    a.textContent="動画を見る ↗";a.className="mail-link";dialogContent.appendChild(a);
  }
  dialog.showModal();
}
function renderWork(item,i){
  const card=document.createElement("article");card.className="work-card";card.dataset.category=item.category||"all";
  card.appendChild(makeThumb(item,i,item.category==="illustration"?"square":"wide"));
  const meta=document.createElement("div");meta.className="work-meta";
  const left=document.createElement("div");
  const title=document.createElement("p");title.className="work-title";title.textContent=item.title||"Untitled";
  const sub=document.createElement("p");sub.className="work-sub";sub.textContent=[item.artist,item.type].filter(Boolean).join(" / ");
  left.append(title,sub);
  const year=document.createElement("span");year.className="work-year";year.textContent=item.year||"";
  meta.append(left,year);card.appendChild(meta);card.addEventListener("click",()=>openDetails(item));grid.appendChild(card);
}
function renderPersonal(item,i){
  const card=document.createElement("article");card.className="work-card personal-card";
  card.appendChild(makeThumb(item,i+2,item.layout||"wide"));
  const meta=document.createElement("div");meta.className="work-meta";
  const left=document.createElement("div");
  const title=document.createElement("p");title.className="work-title";title.textContent=item.title||"Untitled";
  const sub=document.createElement("p");sub.className="work-sub";sub.textContent=item.type||"Personal Work";
  left.append(title,sub);
  const year=document.createElement("span");year.className="work-year";year.textContent=item.year||"";
  meta.append(left,year);card.append(meta);card.addEventListener("click",()=>openDetails(item));pgrid.appendChild(card);
}
async function loadContent(){
  try{
    const [worksRes,personalRes,siteRes]=await Promise.all([
      fetch("data/works.json"),fetch("data/personal.json"),fetch("data/site.json")
    ]);
    const [works,personal,site]=await Promise.all([worksRes.json(),personalRes.json(),siteRes.json()]);
    applySite(site);works.forEach(renderWork);personal.forEach(renderPersonal);
  }catch(error){
    console.error("サイトデータを読み込めませんでした。",error);
    grid.innerHTML='<p class="work-sub">作品データを読み込めませんでした。</p>';
  }
}
document.querySelectorAll(".filter").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===btn));
  document.querySelectorAll(".work-card:not(.personal-card)").forEach(card=>{
    card.hidden=btn.dataset.filter!=="all"&&card.dataset.category!==btn.dataset.filter;
  });
}));
document.querySelector(".dialog-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
loadContent();
