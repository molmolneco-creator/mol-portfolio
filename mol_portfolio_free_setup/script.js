// 作品情報は data/works.json と data/personal.json で管理します。
// Pages CMS（https://app.pagescms.org/）から画像・作品情報を追加できます。
// 画像は assets/uploads/ に保存されます。

const palette = ["#b9c6c0","#d8cfc2","#b7c5d8","#d6d8c8","#c7bfc9","#d7c7b9"];
const grid = document.querySelector("#work-grid");
const pgrid = document.querySelector("#personal-grid");
const dialog = document.querySelector("#work-dialog");
const dialogContent = document.querySelector("#dialog-content");

function makeThumb(item, i) {
  const thumb = document.createElement("div");
  thumb.className = "thumb";
  if (item.image) {
    const img = document.createElement("img");
    img.src = item.image; img.alt = item.title || "作品画像"; thumb.appendChild(img);
  } else {
    thumb.style.background = `linear-gradient(135deg, ${palette[i % palette.length]}, #f0efeb)`;
    const mark = document.createElement("span"); mark.className = "placeholder-mark";
    mark.textContent = "mol"; thumb.appendChild(mark);
  }
  return thumb;
}
function openDetails(item) {
  dialogContent.replaceChildren();
  if (item.image) {
    const img = document.createElement("img"); img.src = item.image; img.alt = item.title || ""; dialogContent.appendChild(img);
  }
  const h = document.createElement("h3"); h.textContent = item.title || "Untitled";
  const meta = document.createElement("p");
  meta.textContent = [item.artist, item.year, item.type].filter(Boolean).join(" / ");
  const desc = document.createElement("p");
  desc.textContent = item.description || item.note || "";
  const roles = document.createElement("p");
  roles.textContent = item.roles ? `担当範囲：${Array.isArray(item.roles) ? item.roles.join("・") : item.roles}` : "";
  dialogContent.append(h, meta, desc, roles);
  if (item.video_url) {
    const a = document.createElement("a"); a.href = item.video_url; a.target = "_blank"; a.rel = "noopener";
    a.textContent = "動画を見る ↗"; a.className = "mail-link"; dialogContent.appendChild(a);
  }
  dialog.showModal();
}
function renderWork(item, i) {
  const card = document.createElement("article"); card.className = "work-card"; card.dataset.category = item.category || "all";
  card.appendChild(makeThumb(item, i));
  const meta = document.createElement("div"); meta.className = "work-meta";
  const left = document.createElement("div");
  const title = document.createElement("p"); title.className = "work-title"; title.textContent = item.title || "Untitled";
  const sub = document.createElement("p"); sub.className = "work-sub";
  sub.textContent = [item.artist, item.type].filter(Boolean).join(" / ");
  left.append(title, sub);
  const year = document.createElement("span"); year.className = "work-year"; year.textContent = item.year || "";
  meta.append(left, year); card.appendChild(meta);
  card.addEventListener("click", () => openDetails(item));
  grid.appendChild(card);
}
function renderPersonal(item, i) {
  const card = document.createElement("article"); card.className = "work-card personal-card";
  card.appendChild(makeThumb(item, i + 2));
  const meta = document.createElement("div"); meta.className = "work-meta";
  const left = document.createElement("div");
  const title = document.createElement("p"); title.className = "work-title"; title.textContent = item.title || "Untitled";
  const sub = document.createElement("p"); sub.className = "work-sub"; sub.textContent = item.type || "Personal Work";
  left.append(title, sub);
  const year = document.createElement("span"); year.className = "work-year"; year.textContent = item.year || "";
  meta.append(left, year); card.append(meta); pgrid.appendChild(card);
}
async function loadContent() {
  try {
    const [worksRes, personalRes] = await Promise.all([
      fetch("data/works.json"), fetch("data/personal.json")
    ]);
    const works = await worksRes.json();
    const personal = await personalRes.json();
    works.forEach(renderWork);
    personal.forEach(renderPersonal);
  } catch (error) {
    console.error("作品データを読み込めませんでした。", error);
    grid.innerHTML = '<p class="work-sub">作品データを読み込めませんでした。</p>';
  }
}
document.querySelectorAll(".filter").forEach(btn => btn.addEventListener("click", () => {
  document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === btn));
  document.querySelectorAll(".work-card:not(.personal-card)").forEach(card => {
    card.hidden = btn.dataset.filter !== "all" && card.dataset.category !== btn.dataset.filter;
  });
}));
document.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });

// SNSリンクは後から設定できます。
const socialUrls = {x:"https://x.com/YOUR_ACCOUNT", instagram:"https://www.instagram.com/YOUR_ACCOUNT/"};
document.querySelectorAll("[data-social]").forEach(a => a.href = socialUrls[a.dataset.social] || "#");
loadContent();
