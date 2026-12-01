
const palette = [
  "#b9c6c0", "#d8cfc2", "#b7c5d8",
  "#d6d8c8", "#c7bfc9", "#d7c7b9"
];

const grid = document.querySelector("#work-grid");
const pgrid = document.querySelector("#personal-grid");
const dialog = document.querySelector("#work-dialog");
const dialogContent = document.querySelector("#dialog-content");

function setText(id, value, multiline = false) {
  const el = document.getElementById(id);
  if (!el || value == null) return;

  if (multiline) {
    el.innerHTML = String(value)
      .split("\n")
      .map(escapeHtml)
      .join("<br>");
  } else {
    el.textContent = value;
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function applySite(site) {
  setText("site-portfolio-label", site.portfolio_label);
  setText("site-name", site.name);
  setText("site-role", site.role);
  setText("site-bio", site.bio, true);
  setText("site-tools-heading", site.tools_heading);
  setText("site-tools-line1", site.tools_line1);
  setText("site-tools-line2", site.tools_line2);
  setText("site-visual-caption", site.visual_caption);
  setText("site-visual-year", site.visual_year);
  setText("site-works-eyebrow", site.works_eyebrow);
  setText("site-works-description", site.works_description);
  setText("site-personal-title", site.personal_title);
  setText("site-contact-eyebrow", site.contact_eyebrow);
  setText("site-contact-title", site.contact_title);
  setText("site-contact-message", site.contact_message);
  setText("site-footer-year", site.footer_year);

  const email = document.getElementById("site-email");

  if (email && site.email) {
    email.textContent = site.email + " ↗";
    email.href = "mailto:" + site.email;
  }

  const urls = {
    x: site.x_url,
    instagram: site.instagram_url
  };

  document.querySelectorAll("[data-social]").forEach(a => {
    a.href = urls[a.dataset.social] || "#";
  });
}

// 投稿日の新しい順に並べ替える
// 日付がない作品は最後に表示する
function sortByDate(items) {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const dateA = a.item.date || "";
      const dateB = b.item.date || "";

      if (!dateA && !dateB) return a.index - b.index;
      if (!dateA) return 1;
      if (!dateB) return -1;

      return dateB.localeCompare(dateA);
    })
    .map(entry => entry.item);
}

function getImages(item) {
  const images = [];

  if (item.image) images.push(item.image);

  if (Array.isArray(item.gallery)) {
    item.gallery.forEach(src => {
      if (src && !images.includes(src)) images.push(src);
    });
  }

  return images;
}

function makeThumb(item, i, defaultLayout) {
  const thumb = document.createElement("div");

  const isSquare = item.layout
    ? item.layout === "square"
    : (item.category === "illustration" || defaultLayout === "square");

  thumb.className = "thumb " + (isSquare ? "thumb-square" : "thumb-wide");

  const image = item.image || (item.gallery && item.gallery[0]);

  if (image) {
    const img = document.createElement("img");
    img.src = image;
    img.alt = item.title || "作品画像";
    img.style.objectPosition = item.image_position || "center";
    thumb.appendChild(img);
  } else {
    thumb.style.background =
      `linear-gradient(135deg, ${palette[i % palette.length]}, #f0efeb)`;

    const mark = document.createElement("span");
    mark.className = "placeholder-mark";
    mark.textContent = "mol";
    thumb.appendChild(mark);
  }

  return thumb;
}

function getYouTubeId(url) {
  if (!url) return null;

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return parsed.pathname.split("/").filter(Boolean)[0] || null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }

      const match = parsed.pathname.match(
        /^\/(?:embed|shorts|live)\/([^/?]+)/
      );

      return match ? match[1] : null;
    }
  } catch (error) {
    return null;
  }

  return null;
}

function addSectionTitle(text) {
  const heading = document.createElement("h4");
  heading.className = "detail-heading";
  heading.textContent = text;
  dialogContent.appendChild(heading);
}

function addVideo(item) {
  if (item.video_file) {
    addSectionTitle("VIDEO");

    const video = document.createElement("video");
    video.className = "detail-video";
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";

    const source = document.createElement("source");
    source.src = item.video_file;
    source.type = item.video_file.toLowerCase().endsWith(".webm")
      ? "video/webm"
      : "video/mp4";

    video.appendChild(source);
    dialogContent.appendChild(video);
  }

  const youtubeId = getYouTubeId(item.video_url);

  if (youtubeId) {
    addSectionTitle("YOUTUBE");

    const frame = document.createElement("iframe");
    frame.className = "detail-youtube";
    frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}`;
    frame.title = item.title || "YouTube video";
    frame.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    frame.loading = "lazy";

    dialogContent.appendChild(frame);
  } else if (item.video_url) {
    const link = document.createElement("a");
    link.href = item.video_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "動画を見る ↗";
    link.className = "mail-link";
    dialogContent.appendChild(link);
  }
}

function openDetails(item) {
  dialogContent.replaceChildren();

  const images = getImages(item);

  if (images.length) {
    const mainImage = document.createElement("img");
    mainImage.className = "detail-main-image";
    mainImage.src = images[0];
    mainImage.alt = item.title || "作品画像";
    mainImage.style.objectPosition = item.image_position || "center";
    dialogContent.appendChild(mainImage);
  }

  const title = document.createElement("h3");
  title.textContent = item.title || "Untitled";

  const meta = document.createElement("p");
  meta.className = "detail-meta";
  meta.textContent = [
    item.artist,
    item.year,
    item.type
  ].filter(Boolean).join(" / ");

  dialogContent.append(title, meta);

  if (item.description || item.note) {
    const desc = document.createElement("p");
    desc.className = "detail-description";
    desc.textContent = item.description || item.note;
    dialogContent.appendChild(desc);
  }

  if (item.roles) {
    const roles = document.createElement("p");
    roles.className = "detail-info";
    roles.textContent = "担当範囲："
      + (Array.isArray(item.roles) ? item.roles.join("・") : item.roles);
    dialogContent.appendChild(roles);
  }

  if (item.software) {
    const software = document.createElement("p");
    software.className = "detail-info";
    software.textContent = "使用ソフト：" + item.software;
    dialogContent.appendChild(software);
  }

  if (images.length > 1) {
    addSectionTitle("GALLERY");

    const gallery = document.createElement("div");
    gallery.className = "detail-gallery";

    images.slice(1).forEach((src, index) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = `${item.title || "作品"} image ${index + 2}`;
      img.loading = "lazy";
      gallery.appendChild(img);
    });

    dialogContent.appendChild(gallery);
  }

  addVideo(item);

  dialog.showModal();
  dialogContent.scrollTop = 0;
}

function renderWork(item, i) {
  const card = document.createElement("article");
  card.className = "work-card";
  card.dataset.category = item.category || "all";

  card.appendChild(makeThumb(
    item,
    i,
    item.category === "illustration" ? "square" : "wide"
  ));

  const meta = document.createElement("div");
  meta.className = "work-meta";

  const left = document.createElement("div");

  const title = document.createElement("p");
  title.className = "work-title";
  title.textContent = item.title || "Untitled";

  const sub = document.createElement("p");
  sub.className = "work-sub";
  sub.textContent = [item.artist, item.type].filter(Boolean).join(" / ");

  left.append(title, sub);

  const year = document.createElement("span");
  year.className = "work-year";
  year.textContent = item.year || "";

  meta.append(left, year);
  card.appendChild(meta);

  card.addEventListener("click", () => openDetails(item));
  grid.appendChild(card);
}

function renderPersonal(item, i) {
  const card = document.createElement("article");
  card.className = "work-card personal-card";

  card.appendChild(makeThumb(item, i + 2, item.layout || "wide"));

  const meta = document.createElement("div");
  meta.className = "work-meta";

  const left = document.createElement("div");

  const title = document.createElement("p");
  title.className = "work-title";
  title.textContent = item.title || "Untitled";

  const sub = document.createElement("p");
  sub.className = "work-sub";
  sub.textContent = item.type || "Personal Work";

  left.append(title, sub);

  const year = document.createElement("span");
  year.className = "work-year";
  year.textContent = item.year || "";

  meta.append(left, year);
  card.appendChild(meta);

  card.addEventListener("click", () => openDetails(item));
  pgrid.appendChild(card);
}

async function loadContent() {
  try {
    const [worksRes, personalRes, siteRes] = await Promise.all([
      fetch("data/works.json"),
      fetch("data/personal.json"),
      fetch("data/site.json")
    ]);

    if (!worksRes.ok || !personalRes.ok || !siteRes.ok) {
      throw new Error("データファイルを読み込めませんでした");
    }

    const [works, personal, site] = await Promise.all([
      worksRes.json(),
      personalRes.json(),
      siteRes.json()
    ]);

    applySite(site);

    sortByDate(works).forEach(renderWork);
    sortByDate(personal).forEach(renderPersonal);

  } catch (error) {
    console.error("サイトデータを読み込めませんでした。", error);
    grid.innerHTML =
      '<p class="work-sub">作品データを読み込めませんでした。</p>';
  }
}

document.querySelectorAll(".filter").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => {
      b.classList.toggle("active", b === btn);
    });

    document.querySelectorAll(".work-card:not(.personal-card)").forEach(card => {
      card.hidden =
        btn.dataset.filter !== "all" &&
        card.dataset.category !== btn.dataset.filter;
    });
  });
});

document.querySelector(".dialog-close").addEventListener("click", () => {
  dialog.close();
});

dialog.addEventListener("click", e => {
  if (e.target === dialog) dialog.close();
});

loadContent();
