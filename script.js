
const palette = [
  "#b9c6c0", "#d8cfc2", "#b7c5d8",
  "#d6d8c8", "#c7bfc9", "#d7c7b9"
];

const grid = document.querySelector("#work-grid");
const pgrid = document.querySelector("#personal-grid");
const dialog = document.querySelector("#work-dialog");
const dialogContent = document.querySelector("#dialog-content");
const heroMedia = document.querySelector("#hero-media");
const cursorCharacter = document.querySelector("#cursor-character");
const cursorCharacterImage = document.querySelector("#cursor-character-image");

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

function setToolsLine(id, value) { const el = document.getElementById(id); if (!el || value == null) return; const icons = {"Premiere Pro":"assets/icons/premiere-pro.svg","After Effects":"assets/icons/after-effects.svg","Photoshop":"assets/icons/photoshop.svg","Blender":"assets/icons/blender.svg"}; const plainTools = ["CLIP STUDIO PAINT", "Live2D"]; const names = String(value).split(/\u3000|\s{2,}|\s*\/\s*/).map(s => s.trim()).filter(Boolean); el.replaceChildren(...names.flatMap((name, i) => { const item = document.createElement("span"); item.className = "tool-item"; let badge; if (icons[name]) { badge = document.createElement("img"); badge.className = "tool-icon"; badge.src = icons[name]; badge.alt = ""; badge.setAttribute("aria-hidden", "true"); } else if (plainTools.includes(name)) { badge = document.createTextNode(""); } else { badge = document.createElement("span"); badge.className = "tool-badge"; badge.setAttribute("aria-hidden", "true"); badge.textContent = name.slice(0, 2); } item.append(badge, document.createTextNode(name)); return i ? [document.createTextNode(" "), item] : [item]; })); } function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function isVideoFile(path) {
  return /\.(mp4|webm)(?:[?#].*)?$/i.test(path || "");
}

function setHeroMedia(path, site = {}) {
  if (!heroMedia) return;
  heroMedia.replaceChildren();

  const heroVisual = heroMedia.closest(".hero-visual");
  if (heroVisual) {
    const desktopHeight = Math.min(1400, Math.max(300, Number(site.visual_height_desktop) || 620));
    const mobileHeight = Math.min(1000, Math.max(200, Number(site.visual_height_mobile) || 480));
    const scale = Math.min(2.5, Math.max(0.5, Number(site.visual_scale) || 1));
    const desktopWidth = Math.min(100, Math.max(30, Number(site.visual_width_desktop) || 100));
    const mobileWidth = Math.min(100, Math.max(30, Number(site.visual_width_mobile) || 100));
    const positionX = Math.min(100, Math.max(0, Number(site.visual_position_x ?? 50)));
    const positionY = Math.min(100, Math.max(0, Number(site.visual_position_y ?? 50)));
    heroVisual.style.setProperty("--hero-visual-height-desktop", `${desktopHeight}px`);
    heroVisual.style.setProperty("--hero-visual-height-mobile", `${mobileHeight}px`);
    heroVisual.style.setProperty("--hero-visual-width-desktop", `${desktopWidth}%`);
    heroVisual.style.setProperty("--hero-visual-width-mobile", `${mobileWidth}%`);
    heroVisual.style.setProperty("--hero-image-scale", String(scale));
    heroVisual.style.setProperty("--hero-position-x", `${positionX}%`);
    heroVisual.style.setProperty("--hero-position-y", `${positionY}%`);
  }

  const mediaPath = path || "assets/uploads/walk.mp4";
  if (isVideoFile(mediaPath)) {
    const video = document.createElement("video");
    video.className = "hero-video";
    video.autoplay = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.preload = "metadata";

    const source = document.createElement("source");
    source.src = mediaPath;
    source.type = /\.webm(?:[?#].*)?$/i.test(mediaPath) ? "video/webm" : "video/mp4";
    video.appendChild(source);
    heroMedia.appendChild(video);
  } else {
    const image = document.createElement("img");
    image.className = "hero-image";
    image.src = mediaPath;
    image.alt = "About Me visual";
    image.loading = "eager";
    heroMedia.appendChild(image);
  }
}

function normalizeList(value) {
  if (Array.isArray(value)) {
    return value.flatMap(entry => normalizeList(entry));
  }
  if (typeof value !== "string" || !value.trim()) return [];
  return value.split(/[,、・;；\n]/).map(entry => entry.trim()).filter(Boolean);
}

function combineValues(selected, custom) {
  return [...new Set([...normalizeList(selected), ...normalizeList(custom)])];
}

function setupCursorCharacter(site) {
  if (!cursorCharacter || !cursorCharacterImage) return;

  const desktopImage = site.cursor_desktop_image || "";
  const mobileImage = site.cursor_mobile_image || desktopImage;
  // This image is shared by desktop click and mobile tap.
  const tapImage = site.cursor_mobile_tap_image || "";
  const size = Math.min(240, Math.max(48, Number(site.cursor_size) || 112));
  const mobilePosition = site.cursor_mobile_position === "left" ? "left" : "right";

  cursorCharacter.hidden = true;
  cursorCharacterImage.removeAttribute("src");
  cursorCharacter.style.setProperty("--cursor-size", `${size}px`);
  cursorCharacter.classList.remove(
    "cursor-character-left",
    "cursor-character-mobile",
    "is-clickable"
  );
  cursorCharacter.classList.toggle("cursor-character-left", mobilePosition === "left");

  const isMobile = window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  const initialImage = isMobile ? (mobileImage || desktopImage) : desktopImage;

  if (!initialImage) return;

  let showingTapImage = false;
  cursorCharacterImage.src = initialImage;
  cursorCharacter.hidden = false;
  cursorCharacter.setAttribute("aria-label", tapImage
    ? "キャラクター画像を切り替える"
    : "キャラクター");

  // Make the character clickable on both desktop and mobile when a second image exists.
  if (tapImage) {
    cursorCharacter.classList.add("is-clickable");
    cursorCharacter.style.pointerEvents = "auto";
    cursorCharacter.style.cursor = "pointer";
    cursorCharacter.onclick = () => {
      showingTapImage = !showingTapImage;
      cursorCharacterImage.src = showingTapImage ? tapImage : initialImage;
    };
  } else {
    cursorCharacter.onclick = null;
    cursorCharacter.style.pointerEvents = isMobile ? "auto" : "none";
    cursorCharacter.style.cursor = "default";
  }

  if (isMobile) {
    cursorCharacter.classList.add("cursor-character-mobile");
    return;
  }

  // Desktop: follow the pointer while remaining clickable.
  let currentX = window.innerWidth / 2;
  let currentY = window.innerHeight / 2;
  let targetX = currentX;
  let targetY = currentY;
  let animationFrame = null;

  cursorCharacter.style.left = `${currentX}px`;
  cursorCharacter.style.top = `${currentY}px`;

  const move = event => {
    targetX = event.clientX;
    targetY = event.clientY;

    if (animationFrame !== null) return;

    const animate = () => {
      currentX += (targetX - currentX) * 0.002;
      currentY += (targetY - currentY) * 0.002;
      cursorCharacter.style.left = `${currentX}px`;
      cursorCharacter.style.top = `${currentY}px`;

      if (
        Math.abs(targetX - currentX) > 0.5 ||
        Math.abs(targetY - currentY) > 0.5
      ) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        animationFrame = null;
      }
    };

    animationFrame = requestAnimationFrame(animate);
  };

  document.addEventListener("mousemove", move, { passive: true });
}
function applySite(site) {
  setText("site-portfolio-label", site.portfolio_label);
  setText("site-name", site.name);
  setText("site-role", site.role);
  setText("site-bio", site.bio, true);
  setText("site-tools-heading", site.tools_heading);
  setToolsLine("site-tools-line1", site.tools_line1);
  setToolsLine("site-tools-line2", site.tools_line2);
  setText("site-visual-caption", site.visual_caption);
  setText("site-visual-year", site.visual_year);
  setText("site-works-eyebrow", site.works_eyebrow);
  setText("site-works-description", site.works_description);
  setText("site-personal-eyebrow", site.personal_eyebrow);
  setText("site-personal-title", site.personal_title);
  setText("site-personal-description", site.personal_description);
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

  setHeroMedia(site.visual_media, site);
  setupCursorCharacter(site);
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

  const roles = combineValues(item.roles, item.roles_other);
  if (roles.length) {
    const rolesEl = document.createElement("p");
    rolesEl.className = "detail-info";
    rolesEl.textContent = "担当範囲：" + roles.join("・");
    dialogContent.appendChild(rolesEl);
  }

  const software = combineValues(item.software, item.software_other);
  if (software.length) {
    const softwareEl = document.createElement("p");
    softwareEl.className = "detail-info";
    softwareEl.textContent = "使用ツール：" + software.join("・");
    dialogContent.appendChild(softwareEl);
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

    const [worksData, personalData, site] = await Promise.all([
      worksRes.json(),
      personalRes.json(),
      siteRes.json()
    ]);

    const works = Array.isArray(worksData) ? worksData : (worksData.items || []);
    const personal = Array.isArray(personalData) ? personalData : (personalData.items || []);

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
