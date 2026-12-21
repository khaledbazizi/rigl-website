const LANGS = ["en", "fr", "ar"];
const dict = () => ({ ...T, ...(window.PAGE_T || {}) });

function setLang(lang) {
  if (!LANGS.includes(lang)) lang = "en";
  const i = LANGS.indexOf(lang);
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  const d = dict();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = d[el.dataset.i18n];
    if (v) el.textContent = v[i];
  });
  const sel = document.getElementById("lang");
  if (sel) sel.value = lang;
  applyLinks();
}

function applyLinks() {
  const i = LANGS.indexOf(document.documentElement.lang);
  const soon = dict().soon[i];
  document.querySelectorAll("[data-store]").forEach((a) => {
    const url = SITE[a.dataset.store + "Url"];
    if (url) { a.href = url; a.classList.remove("disabled"); a.removeAttribute("aria-disabled"); }
    else { a.removeAttribute("href"); a.classList.add("disabled"); a.setAttribute("aria-disabled", "true"); a.dataset.soon = soon; }
  });
  document.querySelectorAll("[data-email]").forEach((a) => {
    if (SITE.email) { a.href = "mailto:" + SITE.email; a.textContent = SITE.email; } else { a.textContent = ""; }
  });
}

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  localStorage.setItem("theme", t);
}

document.addEventListener("DOMContentLoaded", () => {
  const preferred = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  setTheme(preferred);
  document.getElementById("theme")?.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
  document.getElementById("lang")?.addEventListener("change", (e) => setLang(e.target.value));
  const nav = (navigator.language || "en").slice(0, 2);
  setLang(localStorage.getItem("lang") || (LANGS.includes(nav) ? nav : "en"));

  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
});

// Screenshot lightbox
document.addEventListener("DOMContentLoaded", () => {
  const lightbox = document.getElementById("lightbox");
  if (!lightbox) return;

  const image = lightbox.querySelector("img");
  const caption = lightbox.querySelector(".lightbox-content p");
  const items = [...document.querySelectorAll("[data-preview]")];

  let current = 0;

  function openPreview(index) {
    current = index;
    const item = items[current];
    const img = item.querySelector("img");

    image.src = item.dataset.preview;
    image.alt = img?.alt || "Rigl screenshot";

    caption.textContent =
      item.closest("figure")?.querySelector("figcaption")?.textContent ||
      img?.alt ||
      "Rigl";

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    lightbox.querySelector(".lightbox-close").focus();
  }

  function closePreview() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    image.src = "";
  }

  function next() {
    openPreview((current + 1) % items.length);
  }

  function previous() {
    openPreview((current - 1 + items.length) % items.length);
  }

  items.forEach((item, index) => {
    item.addEventListener("click", () => openPreview(index));
  });

  lightbox.querySelector(".lightbox-close").addEventListener("click", closePreview);
  lightbox.querySelector(".lightbox-next").addEventListener("click", next);
  lightbox.querySelector(".lightbox-prev").addEventListener("click", previous);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closePreview();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("open")) return;

    if (e.key === "Escape") closePreview();
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") previous();
  });

  // Basic mobile swipe navigation
  let touchStart = 0;

  lightbox.addEventListener("touchstart", (e) => {
    touchStart = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener("touchend", (e) => {
    const distance = e.changedTouches[0].screenX - touchStart;
    if (Math.abs(distance) < 60) return;
    distance < 0 ? next() : previous();
  }, { passive: true });
});

document.addEventListener("DOMContentLoaded", async () => {
  if (!SITE.api) return;
  try {
    const s = await (await fetch(SITE.api + "/app/settings")).json();
    SITE.buyerUrl = s.play_store_buyer_url || SITE.buyerUrl;
    SITE.vendorUrl = s.play_store_vendor_url || SITE.vendorUrl;
    SITE.email = s.support_email || SITE.email;
    applyLinks();
  } catch (e) { /* the static values stay */ }
});
