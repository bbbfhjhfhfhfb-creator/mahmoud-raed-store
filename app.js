const STORAGE_KEY = "mahmoud_store_apps_v4";
const FAVS_KEY = "mahmoud_store_favs_v1";
const DRAFT_KEY = "mahmoud_store_editor_draft_v1";
const DEFAULT_ICON = "assets/store-icon-192.png";

const DEFAULT_APPS = [
  {
    id: "darb-iraq",
    name: "درب العراق",
    category: "خرائط وملاحة",
    tagline: "طريقك · دليلك · أمانك",
    badge: "متاح مجاناً",
    version: "1.0",
    size: "متاح عبر الرابط",
    platform: "أندرويد",
    published: true,
    desc: "تطبيق مخصص للمساعدة في الوصول والتنقل بين المواقع والمدن داخل العراق بواجهة عربية واضحة وتجربة خرائط سلسة. يُنصح بالتحقق من المسار والبيانات قبل الاعتماد عليها أثناء القيادة.",
    link: "https://drive.google.com/file/d/1G6tlSNH1rnYbyC5bTbizf9j6ibd_pB6g/view?usp=drivesdk",
    icon: "assets/darb-iraq.png",
    screenshots: [
      "assets/darb-screen-1.jpg",
      "assets/darb-screen-2.jpg",
      "assets/darb-screen-3.jpg",
      "assets/darb-screen-4.jpg"
    ],
    features: [
      "خريطة تفاعلية واضحة لمدن وشوارع العراق مع تحديد الموقع الحالي.",
      "اختيار الوجهة ورسم المسار بسهولة وسرعة.",
      "حفظ الأماكن المفضلة ومشاركة موقعك الحالي بضغطة زر.",
      "واجهة عربية نظيفة ومريحة للاستخدام اليومي."
    ],
    highlights: ["خرائط العراق", "حفظ الأماكن", "مشاركة الموقع", "واجهة عربية"],
    createdAt: 2
  },
  {
    id: "iraqi-templates",
    name: "القوالب العراقية الذكية",
    category: "إنتاجية",
    tagline: "59 قالباً جاهزاً للتعبئة والطباعة",
    badge: "59 قالباً",
    version: "1.0",
    size: "متاح عبر الرابط",
    platform: "أندرويد",
    published: true,
    desc: "أداة عملية شاملة لإنشاء وتنظيم قوالب الامتحانات والنماذج المدرسية والمعاملات العراقية القابلة للتعديل والطباعة، مع ترتيب بيانات المدرسة والأسئلة والدرجات والبحث السريع داخل المكتبة.",
    link: "https://drive.google.com/file/d/1_HNpz-co-GmUQAMiBGP80c_EMcqXQN3V/view?usp=drivesdk",
    icon: "assets/iraqi-templates-pro.png",
    screenshots: [
      "assets/templates-screen-1.jpg",
      "assets/templates-screen-2.jpg",
      "assets/templates-screen-3.jpg",
      "assets/templates-screen-4.jpg"
    ],
    features: [
      "مكتبة منظمة تضم 59 قالباً جاهزاً للتعبئة والطباعة.",
      "أقسام مخصصة للمعاملات العراقية والأسئلة المدرسية.",
      "نماذج وقوالب جامعية ومكتبية قابلة للتعديل السريع.",
      "بحث فوري ومفضلة لحفظ القوالب والمستندات الأكثر استخداماً."
    ],
    highlights: ["59 قالباً جاهزاً", "أسئلة مدرسية", "معاملات عراقية", "جاهز للطباعة"],
    createdAt: 1
  }
];

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
  ));
}

function isSafeMedia(src) {
  if (!src) return false;
  if (src.startsWith("assets/") || src.startsWith("data:image/")) return true;
  try {
    const u = new URL(src);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

function isSafeLink(url) {
  if (!url) return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

// ضغط الصور المرفوعة من الجهاز عبر لوحة الرسم لتقليل مساحة التخزين المحلية
function compressImageFile(file, maxSide = 720, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read_fail"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("img_fail"));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function normalizeApp(item) {
  const base = DEFAULT_APPS.find((d) => d.id === item.id) || {};
  return {
    id: item.id || `app-${Date.now()}`,
    name: item.name || base.name || "تطبيق",
    category: item.category || base.category || "أدوات",
    tagline: item.tagline ?? base.tagline ?? "",
    badge: item.badge ?? base.badge ?? "",
    version: item.version ?? base.version ?? "1.0",
    size: item.size ?? base.size ?? "متاح عبر الرابط",
    platform: item.platform ?? base.platform ?? "أندرويد",
    published: item.published !== undefined ? Boolean(item.published) : true,
    desc: item.desc || base.desc || "",
    link: item.link || base.link || "",
    icon: item.icon || base.icon || DEFAULT_ICON,
    screenshots: Array.isArray(item.screenshots) ? item.screenshots : (base.screenshots || []),
    features: Array.isArray(item.features) ? item.features : (base.features || []),
    highlights: Array.isArray(item.highlights) ? item.highlights : (base.highlights || []),
    createdAt: item.createdAt || base.createdAt || Date.now()
  };
}

function loadApps() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(raw) || raw.length === 0) {
      // ترقية بيانات الإصدار السابق إن وجدت
      const legacy = JSON.parse(localStorage.getItem("mahmoud_store_apps_v3") || "null");
      if (Array.isArray(legacy) && legacy.length) return legacy.map(normalizeApp);
      return structuredClone(DEFAULT_APPS);
    }
    return raw.map(normalizeApp);
  } catch {
    return structuredClone(DEFAULT_APPS);
  }
}

function loadFavs() {
  try {
    const raw = JSON.parse(localStorage.getItem(FAVS_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

document.addEventListener("DOMContentLoaded", () => {
  let apps = loadApps();
  let favs = loadFavs();
  let activeCategory = "الكل";
  let spotlightIndex = 0;
  let currentModalAppId = null;
  let lightboxImages = [];
  let lightboxIdx = 0;
  let pendingDeleteId = null;
  let deferredInstallPrompt = null;

  // حالة المحرر
  let edIconData = DEFAULT_ICON;
  let edShots = [];
  let edFeatures = [];
  let edTags = [];
  let autosaveTimer = null;

  const header = document.getElementById("site-header");
  const scrollProgress = document.getElementById("scroll-progress");
  const toastEl = document.getElementById("toast");
  const appsGrid = document.getElementById("apps-grid");
  const emptyState = document.getElementById("empty-state");
  const emptyStateText = document.getElementById("empty-state-text");
  const searchInput = document.getElementById("search-input");
  const searchClear = document.getElementById("search-clear");
  const sortSelect = document.getElementById("sort-select");
  const spotlightCard = document.getElementById("spotlight-card");
  const spotlightTabs = document.getElementById("spotlight-tabs");
  const appModal = document.getElementById("app-modal");
  const galleryLightbox = document.getElementById("gallery-lightbox");
  const studioShell = document.getElementById("studio-shell");

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 3200);
  }

  function saveApps() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
      return true;
    } catch {
      showToast("مساحة التخزين المحلية ممتلئة، احذف بعض اللقطات الكبيرة.");
      return false;
    }
  }

  function saveFavs() {
    localStorage.setItem(FAVS_KEY, JSON.stringify(favs));
  }

  function publishedApps() {
    return apps.filter((a) => a.published !== false);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  // تقدم التمرير والشريط العائم
  function updateScroll() {
    const y = window.scrollY;
    header.classList.toggle("scrolled", y > 24);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  }
  updateScroll();
  window.addEventListener("scroll", updateScroll, { passive: true });

  // إضاءة تتبع المؤشر
  if (window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".glass-surface");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width) * 100}%`);
      card.style.setProperty("--my", `${((e.clientY - rect.top) / rect.height) * 100}%`);
    });
  }

  // ظهور العناصر
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        obs.unobserve(e.target);
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // قائمة الجوال
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  function closeMobileMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
    mobileDrawer.classList.remove("open");
    mobileDrawer.setAttribute("aria-hidden", "true");
  }
  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    mobileDrawer.classList.toggle("open", !open);
    mobileDrawer.setAttribute("aria-hidden", String(open));
  });
  mobileDrawer.querySelectorAll(".mobile-link").forEach((l) => l.addEventListener("click", closeMobileMenu));

  // تثبيت المتجر كتطبيق
  const installBtn = document.getElementById("install-app-btn");
  const mobileInstallBtn = document.getElementById("mobile-install-btn");

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    installBtn.hidden = false;
    mobileInstallBtn.hidden = false;
  });

  async function triggerInstall() {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const res = await deferredInstallPrompt.userChoice;
      if (res.outcome === "accepted") {
        showToast("تم تثبيت متجر محمود رائد بنجاح!");
      }
      deferredInstallPrompt = null;
      installBtn.hidden = true;
      mobileInstallBtn.hidden = true;
    } else {
      showToast("لتثبيت المتجر: افتح قائمة المتصفح ثم اختر إضافة إلى الشاشة الرئيسية.");
    }
  }
  installBtn.addEventListener("click", triggerInstall);
  mobileInstallBtn.addEventListener("click", () => { closeMobileMenu(); triggerInstall(); });
  document.getElementById("bk-install-btn").addEventListener("click", triggerInstall);

  // تحديث الإحصائيات
  function updateStats() {
    const pub = publishedApps();
    const totalScreens = pub.reduce((acc, a) => acc + (a.screenshots?.length || 0), 0);
    const validFavs = favs.filter((id) => pub.some((a) => a.id === id)).length;
    document.getElementById("stat-total").textContent = String(pub.length);
    document.getElementById("stat-screens").textContent = String(totalScreens);
    document.getElementById("stat-favs").textContent = String(validFavs);
    document.getElementById("fav-filter-count").textContent = String(validFavs);
  }

  // عرض التطبيق المميز
  function renderSpotlight() {
    const list = publishedApps();
    if (!list.length) {
      spotlightCard.hidden = true;
      spotlightTabs.innerHTML = "";
      return;
    }
    spotlightCard.hidden = false;
    if (spotlightIndex >= list.length) spotlightIndex = 0;
    const app = list[spotlightIndex];

    spotlightCard.classList.add("is-switching");
    setTimeout(() => {
      document.getElementById("spotlight-cat").textContent = app.category;
      const iconEl = document.getElementById("spotlight-icon");
      iconEl.src = isSafeMedia(app.icon) ? app.icon : DEFAULT_ICON;
      iconEl.alt = `أيقونة ${app.name}`;
      document.getElementById("spotlight-title").textContent = app.name;
      document.getElementById("spotlight-tagline").textContent = app.tagline || app.category;
      document.getElementById("spotlight-desc").textContent = app.desc;

      const dl = document.getElementById("spotlight-download");
      dl.href = isSafeLink(app.link) ? app.link : "#";
      dl.onclick = () => showToast(`جاري فتح رابط تحميل ${app.name}`);

      const chips = app.highlights?.length ? app.highlights : [app.category, app.badge || "متاح للتحميل"];
      document.getElementById("spotlight-highlights").innerHTML = chips
        .slice(0, 4)
        .map((c) => `<span class="highlight-chip">${escapeHtml(c)}</span>`)
        .join("");

      const s1 = document.getElementById("spotlight-screen-1");
      const s2 = document.getElementById("spotlight-screen-2");
      const shots = (app.screenshots || []).filter(isSafeMedia);
      s1.src = shots[0] || (isSafeMedia(app.icon) ? app.icon : DEFAULT_ICON);
      s1.alt = `معاينة ${app.name}`;
      s2.src = shots[1] || s1.src;
      s2.alt = `لقطة ثانية من ${app.name}`;

      document.getElementById("spotlight-details-btn").onclick = () => openAppModal(app.id);
      spotlightCard.classList.remove("is-switching");
    }, 100);

    spotlightTabs.innerHTML = list
      .slice(0, 6)
      .map(
        (a, i) => `
        <button type="button" class="spotlight-tab ${i === spotlightIndex ? "active" : ""}" data-spot-idx="${i}" role="tab" aria-selected="${i === spotlightIndex}">
          <img src="${escapeHtml(isSafeMedia(a.icon) ? a.icon : DEFAULT_ICON)}" alt="" />
          <span>${escapeHtml(a.name)}</span>
        </button>`
      )
      .join("");

    spotlightTabs.querySelectorAll("[data-spot-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        spotlightIndex = Number(btn.dataset.spotIdx);
        renderSpotlight();
      });
    });
  }

  // بناء بطاقة تطبيق (تُستخدم في المتجر وفي المعاينة الحية داخل المحرر)
  function buildAppCardMarkup(a, { previewMode = false } = {}) {
    const isFav = !previewMode && favs.includes(a.id);
    const shots = (a.screenshots || []).filter(isSafeMedia).slice(0, 4);
    const iconSrc = isSafeMedia(a.icon) ? a.icon : DEFAULT_ICON;

    const screensMarkup = shots.length
      ? `<div class="card-screens-strip" aria-label="معاينة لقطات ${escapeHtml(a.name)}">
          ${shots
            .map((src, idx) =>
              previewMode
                ? `<div class="card-screen-thumb"><img src="${escapeHtml(src)}" alt="" /></div>`
                : `<button type="button" class="card-screen-thumb" data-open-gallery="${escapeHtml(a.id)}" data-shot-idx="${idx}" aria-label="تكبير لقطة ${idx + 1}">
                    <img src="${escapeHtml(src)}" alt="لقطة شاشة ${idx + 1} من ${escapeHtml(a.name)}" loading="lazy" />
                  </button>`
            )
            .join("")}
        </div>`
      : "";

    return `
      <article class="app-card glass-surface">
        <div class="app-card-top">
          <div class="app-card-identity">
            <img src="${escapeHtml(iconSrc)}" alt="أيقونة ${escapeHtml(a.name || "التطبيق")}" class="app-card-icon" />
            <div class="app-card-title-wrap">
              <h3>${escapeHtml(a.name || "اسم التطبيق يظهر هنا")}</h3>
              <div class="app-card-meta">
                <span class="tag">${escapeHtml(a.category || "أدوات")}</span>
                ${a.badge ? `<span class="tag tag-muted">${escapeHtml(a.badge)}</span>` : ""}
              </div>
            </div>
          </div>
          <button
            type="button"
            class="fav-toggle ${isFav ? "is-fav" : ""}"
            ${previewMode ? "disabled" : `data-fav-id="${escapeHtml(a.id)}"`}
            aria-label="${isFav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M12 20.5l-7.2-6.8A4.8 4.8 0 0 1 11.6 7l.4.4.4-.4a4.8 4.8 0 0 1 6.8 6.7L12 20.5z" stroke-linejoin="round" />
            </svg>
          </button>
        </div>

        ${screensMarkup}

        <p class="app-card-desc">${escapeHtml(a.desc || "سيظهر هنا وصف التطبيق فور كتابته داخل المحرر.")}</p>

        <div class="app-card-actions">
          <a
            href="${escapeHtml(previewMode ? "#" : (isSafeLink(a.link) ? a.link : "#"))}"
            ${previewMode ? "" : 'target="_blank" rel="noopener noreferrer"'}
            class="btn btn-primary"
          >
            <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
              <path d="M12 3v12m0 0l-5-5m5 5l5-5M5 20h14" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>تحميل</span>
          </a>
          <button type="button" class="btn btn-secondary" ${previewMode ? "disabled" : `data-open-app="${escapeHtml(a.id)}"`}>التفاصيل</button>
          <button type="button" class="fav-toggle" ${previewMode ? "disabled" : `data-copy-app="${escapeHtml(a.id)}"`} aria-label="نسخ الرابط">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <rect x="9" y="9" width="12" height="12" rx="2.2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke-linecap="round" />
            </svg>
          </button>
        </div>
      </article>
    `;
  }

  function renderCatalog() {
    const query = searchInput.value.trim().toLowerCase();
    searchClear.hidden = !query;

    let list = publishedApps().filter((a) => {
      const catMatch =
        activeCategory === "الكل" ||
        (activeCategory === "المفضلة" ? favs.includes(a.id) : a.category === activeCategory);
      const hay = `${a.name} ${a.tagline || ""} ${a.desc} ${a.category}`.toLowerCase();
      return catMatch && (!query || hay.includes(query));
    });

    const sortBy = sortSelect.value;
    if (sortBy === "newest") list = [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    else if (sortBy === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "ar"));

    appsGrid.innerHTML = list.map((a) => buildAppCardMarkup(a)).join("");
    emptyState.hidden = list.length > 0;
    if (!list.length) {
      emptyStateText.textContent =
        activeCategory === "المفضلة"
          ? "لم تُضف أي تطبيق إلى المفضلة بعد. اضغط على أيقونة القلب لحفظ تطبيقاتك المفضلة."
          : "جرّب تعديل كلمة البحث أو اختيار تصنيف آخر لعرض التطبيقات المتاحة.";
    }

    appsGrid.querySelectorAll("[data-open-app]").forEach((btn) => btn.addEventListener("click", () => openAppModal(btn.dataset.openApp)));
    appsGrid.querySelectorAll("[data-fav-id]").forEach((btn) => btn.addEventListener("click", () => toggleFav(btn.dataset.favId)));
    appsGrid.querySelectorAll("[data-copy-app]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const app = apps.find((a) => a.id === btn.dataset.copyApp);
        if (!app?.link) return;
        try {
          await copyText(app.link);
          showToast(`تم نسخ رابط تحميل ${app.name}`);
        } catch {
          showToast("تعذر نسخ الرابط.");
        }
      });
    });
    appsGrid.querySelectorAll("[data-open-gallery]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const app = apps.find((a) => a.id === btn.dataset.openGallery);
        if (app?.screenshots?.length) openLightbox(app.screenshots.filter(isSafeMedia), Number(btn.dataset.shotIdx || 0));
      });
    });

    updateStats();
  }

  function toggleFav(id) {
    const app = apps.find((a) => a.id === id);
    if (!app) return;
    if (favs.includes(id)) {
      favs = favs.filter((x) => x !== id);
      showToast(`تمت إزالة ${app.name} من المفضلة`);
    } else {
      favs.push(id);
      showToast(`تمت إضافة ${app.name} إلى المفضلة`);
    }
    saveFavs();
    renderCatalog();
    if (currentModalAppId === id && !appModal.hidden) updateModalFavButton(id);
  }

  // البحث والفرز والتصنيفات
  searchInput.addEventListener("input", renderCatalog);
  searchClear.addEventListener("click", () => { searchInput.value = ""; renderCatalog(); searchInput.focus(); });
  sortSelect.addEventListener("change", renderCatalog);

  document.getElementById("category-filters").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    activeCategory = btn.dataset.category;
    document.querySelectorAll(".filter-pill").forEach((p) => {
      p.classList.toggle("active", p === btn);
      p.setAttribute("aria-selected", String(p === btn));
    });
    renderCatalog();
  });

  document.getElementById("reset-filters-btn").addEventListener("click", () => {
    searchInput.value = "";
    activeCategory = "الكل";
    document.querySelectorAll(".filter-pill").forEach((p) => {
      const active = p.dataset.category === "الكل";
      p.classList.toggle("active", active);
      p.setAttribute("aria-selected", String(active));
    });
    renderCatalog();
  });

  // نافذة تفاصيل التطبيق
  function updateModalFavButton(id) {
    document.getElementById("modal-fav-label").textContent = favs.includes(id) ? "إزالة من المفضلة" : "إضافة إلى المفضلة";
  }

  function openAppModal(id) {
    const app = apps.find((a) => a.id === id);
    if (!app) return;
    currentModalAppId = id;

    document.getElementById("modal-category").textContent = app.category;
    document.getElementById("modal-title").textContent = app.name;
    document.getElementById("modal-tagline").textContent = app.tagline || "";
    document.getElementById("modal-desc").textContent = app.desc;

    const icon = document.getElementById("modal-icon");
    icon.src = isSafeMedia(app.icon) ? app.icon : DEFAULT_ICON;
    icon.alt = `أيقونة ${app.name}`;

    const badges = [app.category, app.badge, "رابط مباشر"].filter(Boolean);
    document.getElementById("modal-badges").innerHTML = badges.map((b) => `<span class="tag">${escapeHtml(b)}</span>`).join("");

    document.getElementById("modal-specs-strip").innerHTML = `
      <div class="spec-cell"><small>الإصدار</small><strong>${escapeHtml(app.version || "1.0")}</strong></div>
      <div class="spec-cell"><small>الحجم</small><strong>${escapeHtml(app.size || "غير محدد")}</strong></div>
      <div class="spec-cell"><small>المنصة</small><strong>${escapeHtml(app.platform || "أندرويد")}</strong></div>
    `;

    document.getElementById("modal-download").href = isSafeLink(app.link) ? app.link : "#";
    updateModalFavButton(id);

    const featWrap = document.getElementById("modal-features-wrap");
    if (app.features?.length) {
      featWrap.hidden = false;
      document.getElementById("modal-features").innerHTML = app.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("");
    } else {
      featWrap.hidden = true;
    }

    const galWrap = document.getElementById("modal-gallery-wrap");
    const shots = (app.screenshots || []).filter(isSafeMedia);
    if (shots.length) {
      galWrap.hidden = false;
      const galGrid = document.getElementById("modal-screenshots");
      galGrid.innerHTML = shots
        .map(
          (src, idx) =>
            `<button type="button" class="screenshot-item" data-modal-shot="${idx}" aria-label="تكبير لقطة ${idx + 1}">
              <img src="${escapeHtml(src)}" alt="لقطة شاشة ${idx + 1}" loading="lazy" />
            </button>`
        )
        .join("");
      galGrid.querySelectorAll("[data-modal-shot]").forEach((btn) => {
        btn.addEventListener("click", () => openLightbox(shots, Number(btn.dataset.modalShot)));
      });
    } else {
      galWrap.hidden = true;
    }

    appModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function syncBodyLock() {
    document.body.style.overflow = (!appModal.hidden || !galleryLightbox.hidden || !studioShell.hidden) ? "hidden" : "";
  }

  document.getElementById("app-modal-close").addEventListener("click", () => { appModal.hidden = true; syncBodyLock(); });
  appModal.addEventListener("click", (e) => { if (e.target === appModal) { appModal.hidden = true; syncBodyLock(); } });
  document.getElementById("modal-fav-btn").addEventListener("click", () => { if (currentModalAppId) toggleFav(currentModalAppId); });
  document.getElementById("modal-copy-btn").addEventListener("click", async () => {
    const app = apps.find((a) => a.id === currentModalAppId);
    if (!app?.link) return;
    try { await copyText(app.link); showToast(`تم نسخ رابط تحميل ${app.name}`); } catch { showToast("تعذر نسخ الرابط."); }
  });

  // عارض الصور المكبّر
  function renderLightbox() {
    if (!lightboxImages.length) return;
    document.getElementById("lightbox-img").src = lightboxImages[lightboxIdx];
    document.getElementById("lightbox-counter").textContent = `${lightboxIdx + 1} / ${lightboxImages.length}`;
  }
  function openLightbox(images, index = 0) {
    lightboxImages = images;
    lightboxIdx = index;
    renderLightbox();
    galleryLightbox.hidden = false;
    syncBodyLock();
  }
  document.getElementById("lightbox-close").addEventListener("click", () => { galleryLightbox.hidden = true; syncBodyLock(); });
  galleryLightbox.addEventListener("click", (e) => { if (e.target === galleryLightbox) { galleryLightbox.hidden = true; syncBodyLock(); } });
  document.getElementById("lightbox-prev").addEventListener("click", () => {
    lightboxIdx = (lightboxIdx - 1 + lightboxImages.length) % lightboxImages.length;
    renderLightbox();
  });
  document.getElementById("lightbox-next").addEventListener("click", () => {
    lightboxIdx = (lightboxIdx + 1) % lightboxImages.length;
    renderLightbox();
  });

  /* ==============================
     استوديو إدارة المتجر (كامل الشاشة)
     ============================== */
  const studioSearch = document.getElementById("studio-search");
  const studioStatusFilter = document.getElementById("studio-status-filter");
  const editorGrid = document.getElementById("editor-grid");

  function switchStudioTab(tabName) {
    document.querySelectorAll(".studio-nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.studioTab === tabName);
    });
    document.querySelectorAll(".studio-pane").forEach((pane) => {
      pane.classList.toggle("active", pane.dataset.pane === tabName);
    });
    if (tabName === "apps") renderStudioApps();
    if (tabName === "backup") renderBackupStats();
    if (tabName === "editor") renderLivePreview();
  }

  document.querySelectorAll(".studio-nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchStudioTab(btn.dataset.studioTab));
  });

  document.querySelectorAll(".ed-switch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".ed-switch-btn").forEach((b) => b.classList.toggle("active", b === btn));
      editorGrid.dataset.view = btn.dataset.edView;
      if (btn.dataset.edView === "preview") renderLivePreview();
    });
  });

  function openStudio(initialTab = "apps") {
    closeMobileMenu();
    studioShell.hidden = false;
    syncBodyLock();
    switchStudioTab(initialTab);
    renderStudioApps();
    renderBackupStats();
  }

  function closeStudio() {
    studioShell.hidden = true;
    syncBodyLock();
    if (location.hash === "#studio") history.replaceState(null, "", "#home");
  }

  document.getElementById("manager-open-btn").addEventListener("click", () => openStudio("apps"));
  document.getElementById("mobile-manager-btn").addEventListener("click", () => openStudio("apps"));
  document.getElementById("footer-studio-btn").addEventListener("click", () => openStudio("apps"));
  document.getElementById("studio-close-btn").addEventListener("click", closeStudio);
  document.getElementById("studio-new-app-btn").addEventListener("click", () => {
    resetEditorForm(true);
    switchStudioTab("editor");
  });

  // قائمة التطبيقات داخل الاستوديو
  function renderStudioApps() {
    const q = studioSearch.value.trim().toLowerCase();
    const status = studioStatusFilter.value;
    const pubCount = apps.filter((a) => a.published !== false).length;
    const draftCount = apps.length - pubCount;

    document.getElementById("studio-nav-count").textContent = String(apps.length);
    document.getElementById("st-pub-count").textContent = String(pubCount);
    document.getElementById("st-draft-count").textContent = String(draftCount);

    const list = apps.filter((a) => {
      const okStatus = status === "all" || (status === "published" ? a.published !== false : a.published === false);
      const okQ = !q || `${a.name} ${a.category} ${a.desc}`.toLowerCase().includes(q);
      return okStatus && okQ;
    });

    const wrap = document.getElementById("studio-apps-list");
    if (!list.length) {
      wrap.innerHTML = `<div class="empty-state glass-surface"><h3>لا توجد تطبيقات في هذه القائمة</h3><p>اضغط على «+ تطبيق جديد» لإضافة تطبيق إلى المتجر.</p></div>`;
      return;
    }

    wrap.innerHTML = list
      .map((a) => {
        const realIdx = apps.findIndex((x) => x.id === a.id);
        const isPub = a.published !== false;
        const confirmDel = pendingDeleteId === a.id;
        return `
          <div class="st-app-card ${isPub ? "" : "is-draft"}">
            <img src="${escapeHtml(isSafeMedia(a.icon) ? a.icon : DEFAULT_ICON)}" alt="" class="st-app-icon" />
            <div class="st-app-meta">
              <h3>${escapeHtml(a.name)}</h3>
              <div class="st-app-tags">
                <span class="st-status-pill ${isPub ? "pub" : "draft"}">${isPub ? "منشور" : "مسودة مخفية"}</span>
                <span class="tag">${escapeHtml(a.category)}</span>
                <span class="tag tag-muted">${(a.screenshots || []).length} لقطات</span>
              </div>
            </div>
            <div class="st-app-actions">
              <button type="button" class="st-mini-btn" data-st-move="up" data-id="${escapeHtml(a.id)}" ${realIdx === 0 ? "disabled" : ""} title="تحريك للأعلى">↑</button>
              <button type="button" class="st-mini-btn" data-st-move="down" data-id="${escapeHtml(a.id)}" ${realIdx === apps.length - 1 ? "disabled" : ""} title="تحريك للأسفل">↓</button>
              <button type="button" class="st-mini-btn" data-st-toggle="${escapeHtml(a.id)}">${isPub ? "إخفاء" : "نشر"}</button>
              <button type="button" class="st-mini-btn" data-st-dup="${escapeHtml(a.id)}">تكرار</button>
              <button type="button" class="st-mini-btn" data-st-preview="${escapeHtml(a.id)}">معاينة</button>
              <button type="button" class="st-mini-btn" data-st-edit="${escapeHtml(a.id)}">تعديل</button>
              <button type="button" class="st-mini-btn ${confirmDel ? "confirm-del" : "danger"}" data-st-del="${escapeHtml(a.id)}">${confirmDel ? "تأكيد الحذف؟" : "حذف"}</button>
            </div>
          </div>`;
      })
      .join("");

    wrap.querySelectorAll("[data-st-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = apps.findIndex((a) => a.id === btn.dataset.id);
        const dir = btn.dataset.stMove === "up" ? -1 : 1;
        const target = idx + dir;
        if (idx < 0 || target < 0 || target >= apps.length) return;
        [apps[idx], apps[target]] = [apps[target], apps[idx]];
        saveApps();
        refreshAll();
        showToast("تم تحديث ترتيب التطبيقات.");
      });
    });

    wrap.querySelectorAll("[data-st-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const app = apps.find((a) => a.id === btn.dataset.stToggle);
        if (!app) return;
        app.published = app.published === false;
        saveApps();
        refreshAll();
        showToast(app.published ? `تم نشر ${app.name} في المتجر.` : `تم تحويل ${app.name} إلى مسودة.`);
      });
    });

    wrap.querySelectorAll("[data-st-dup]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const app = apps.find((a) => a.id === btn.dataset.stDup);
        if (!app) return;
        apps.unshift({
          ...structuredClone(app),
          id: `app-${Date.now()}`,
          name: `${app.name} (نسخة)`,
          published: false,
          createdAt: Date.now()
        });
        saveApps();
        refreshAll();
        showToast("تم تكرار التطبيق كمسودة.");
      });
    });

    wrap.querySelectorAll("[data-st-preview]").forEach((btn) => {
      btn.addEventListener("click", () => openAppModal(btn.dataset.stPreview));
    });

    wrap.querySelectorAll("[data-st-edit]").forEach((btn) => {
      btn.addEventListener("click", () => loadIntoEditor(btn.dataset.stEdit));
    });

    wrap.querySelectorAll("[data-st-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.stDel;
        if (pendingDeleteId !== id) {
          pendingDeleteId = id;
          renderStudioApps();
          setTimeout(() => { if (pendingDeleteId === id) { pendingDeleteId = null; renderStudioApps(); } }, 4000);
          return;
        }
        pendingDeleteId = null;
        apps = apps.filter((a) => a.id !== id);
        favs = favs.filter((f) => f !== id);
        saveApps();
        saveFavs();
        refreshAll();
        showToast("تم حذف التطبيق من الاستوديو.");
      });
    });
  }

  studioSearch.addEventListener("input", renderStudioApps);
  studioStatusFilter.addEventListener("change", renderStudioApps);

  // وظائف المحرر التفاعلي
  function readEditorDraft() {
    return {
      id: document.getElementById("ed-id").value,
      name: document.getElementById("ed-name").value.trim(),
      category: document.getElementById("ed-category").value,
      tagline: document.getElementById("ed-tagline").value.trim(),
      badge: document.getElementById("ed-badge").value.trim(),
      version: document.getElementById("ed-version").value.trim(),
      size: document.getElementById("ed-size").value.trim(),
      platform: document.getElementById("ed-platform").value.trim(),
      published: document.getElementById("ed-published").checked,
      desc: document.getElementById("ed-desc").value.trim(),
      link: document.getElementById("ed-link").value.trim(),
      icon: edIconData,
      screenshots: edShots,
      features: edFeatures,
      highlights: edTags
    };
  }

  function renderLivePreview() {
    const draft = readEditorDraft();
    document.getElementById("live-preview-card").innerHTML = buildAppCardMarkup(draft, { previewMode: true });
    document.getElementById("ed-icon-preview").src = isSafeMedia(edIconData) ? edIconData : DEFAULT_ICON;
  }

  function scheduleAutosave() {
    document.getElementById("ed-autosave-label").textContent = "تغييرات قيد الحفظ...";
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(readEditorDraft()));
        document.getElementById("ed-autosave-label").textContent = "حُفظت المسودة تلقائياً على الجهاز";
      } catch {
        document.getElementById("ed-autosave-label").textContent = "المسودة كبيرة على الحفظ المؤقت";
      }
    }, 400);
    renderLivePreview();
  }

  function renderEditorLists() {
    // اللقطات
    const sg = document.getElementById("ed-shots-grid");
    sg.innerHTML = edShots
      .map(
        (src, i) => `
        <div class="ed-shot-tile">
          <img src="${escapeHtml(src)}" alt="لقطة ${i + 1}" />
          <div class="ed-shot-ctrls">
            <button type="button" data-shot-move="-1" data-idx="${i}" title="تحريك يميناً">→</button>
            <button type="button" data-shot-move="1" data-idx="${i}" title="تحريك يساراً">←</button>
            <button type="button" data-shot-del="${i}" title="حذف">×</button>
          </div>
        </div>`
      )
      .join("");
    sg.querySelectorAll("[data-shot-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.idx);
        const t = i + Number(btn.dataset.shotMove);
        if (t < 0 || t >= edShots.length) return;
        [edShots[i], edShots[t]] = [edShots[t], edShots[i]];
        renderEditorLists();
        scheduleAutosave();
      });
    });
    sg.querySelectorAll("[data-shot-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        edShots.splice(Number(btn.dataset.shotDel), 1);
        renderEditorLists();
        scheduleAutosave();
      });
    });

    // المزايا
    const fl = document.getElementById("ed-feat-list");
    fl.innerHTML = edFeatures
      .map((f, i) => `<li class="ed-chip-row"><span>${escapeHtml(f)}</span><button type="button" data-feat-del="${i}" aria-label="حذف الميزة">×</button></li>`)
      .join("");
    fl.querySelectorAll("[data-feat-del]").forEach((btn) => {
      btn.addEventListener("click", () => { edFeatures.splice(Number(btn.dataset.featDel), 1); renderEditorLists(); scheduleAutosave(); });
    });

    // الوسوم
    const tl = document.getElementById("ed-tag-list");
    tl.innerHTML = edTags
      .map((t, i) => `<span class="ed-tag-chip">${escapeHtml(t)}<button type="button" data-tag-del="${i}" aria-label="حذف الوسم">×</button></span>`)
      .join("");
    tl.querySelectorAll("[data-tag-del]").forEach((btn) => {
      btn.addEventListener("click", () => { edTags.splice(Number(btn.dataset.tagDel), 1); renderEditorLists(); scheduleAutosave(); });
    });
  }

  function resetEditorForm(clearDraft = false) {
    document.getElementById("studio-editor-form").reset();
    document.getElementById("ed-id").value = "";
    document.getElementById("ed-published").checked = true;
    document.getElementById("ed-version").value = "1.0";
    document.getElementById("ed-platform").value = "أندرويد";
    document.getElementById("ed-icon-url").value = "";
    edIconData = DEFAULT_ICON;
    edShots = [];
    edFeatures = [];
    edTags = [];
    document.getElementById("ed-heading").textContent = "إضافة تطبيق جديد";
    document.getElementById("ed-save-btn").textContent = "حفظ ونشر التطبيق";
    document.getElementById("ed-autosave-label").textContent = "جاهز للتحرير";
    if (clearDraft) localStorage.removeItem(DRAFT_KEY);
    renderEditorLists();
    renderLivePreview();
  }

  function loadIntoEditor(id) {
    const app = apps.find((a) => a.id === id);
    if (!app) return;
    document.getElementById("ed-id").value = app.id;
    document.getElementById("ed-name").value = app.name;
    document.getElementById("ed-category").value = app.category;
    document.getElementById("ed-tagline").value = app.tagline || "";
    document.getElementById("ed-badge").value = app.badge || "";
    document.getElementById("ed-version").value = app.version || "1.0";
    document.getElementById("ed-size").value = app.size || "";
    document.getElementById("ed-platform").value = app.platform || "أندرويد";
    document.getElementById("ed-published").checked = app.published !== false;
    document.getElementById("ed-desc").value = app.desc || "";
    document.getElementById("ed-link").value = app.link || "";
    document.getElementById("ed-icon-url").value = (app.icon || "").startsWith("http") ? app.icon : "";
    edIconData = app.icon || DEFAULT_ICON;
    edShots = [...(app.screenshots || [])];
    edFeatures = [...(app.features || [])];
    edTags = [...(app.highlights || [])];
    document.getElementById("ed-heading").textContent = `تعديل: ${app.name}`;
    document.getElementById("ed-save-btn").textContent = "حفظ التعديلات";
    document.getElementById("ed-autosave-label").textContent = "يتم تعديل تطبيق حالي";
    renderEditorLists();
    switchStudioTab("editor");
  }

  // استماع حي لكل حقول المحرر
  ["ed-name", "ed-category", "ed-tagline", "ed-badge", "ed-version", "ed-size", "ed-platform", "ed-desc", "ed-link", "ed-published"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("input", scheduleAutosave);
    el.addEventListener("change", scheduleAutosave);
  });

  // رفع الأيقونة من الجهاز أو رابط
  document.getElementById("ed-icon-file").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      edIconData = await compressImageFile(file, 256, 0.82);
      document.getElementById("ed-icon-url").value = "";
      scheduleAutosave();
      showToast("تم رفع الأيقونة وضغطها بنجاح.");
    } catch {
      showToast("تعذر قراءة صورة الأيقونة.");
    } finally {
      e.target.value = "";
    }
  });
  document.getElementById("ed-icon-url").addEventListener("input", (e) => {
    const v = e.target.value.trim();
    if (isSafeMedia(v)) edIconData = v;
    else if (!v) edIconData = DEFAULT_ICON;
    scheduleAutosave();
  });
  document.getElementById("ed-icon-clear").addEventListener("click", () => {
    edIconData = DEFAULT_ICON;
    document.getElementById("ed-icon-url").value = "";
    scheduleAutosave();
  });

  // رفع وإضافة لقطات الشاشة
  document.getElementById("ed-shots-file").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 6);
    if (!files.length) return;
    try {
      for (const f of files) {
        const compressed = await compressImageFile(f, 700, 0.72);
        edShots.push(compressed);
      }
      renderEditorLists();
      scheduleAutosave();
      showToast(`تمت إضافة ${files.length} لقطة شاشة.`);
    } catch {
      showToast("تعذر رفع إحدى الصور.");
    } finally {
      e.target.value = "";
    }
  });
  document.getElementById("ed-shot-add-btn").addEventListener("click", () => {
    const inp = document.getElementById("ed-shot-url-input");
    const v = inp.value.trim();
    if (!isSafeMedia(v)) { showToast("أدخل رابط صورة صالح."); return; }
    edShots.push(v);
    inp.value = "";
    renderEditorLists();
    scheduleAutosave();
  });

  // إضافة مزايا ووسوم
  function addFeature() {
    const inp = document.getElementById("ed-feat-input");
    const v = inp.value.trim();
    if (!v) return;
    edFeatures.push(v);
    inp.value = "";
    renderEditorLists();
    scheduleAutosave();
  }
  document.getElementById("ed-feat-add-btn").addEventListener("click", addFeature);
  document.getElementById("ed-feat-input").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addFeature(); } });

  function addTag() {
    const inp = document.getElementById("ed-tag-input");
    const v = inp.value.trim();
    if (!v) return;
    edTags.push(v);
    inp.value = "";
    renderEditorLists();
    scheduleAutosave();
  }
  document.getElementById("ed-tag-add-btn").addEventListener("click", addTag);
  document.getElementById("ed-tag-input").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } });

  document.getElementById("ed-reset-btn").addEventListener("click", () => {
    resetEditorForm(true);
    showToast("تم تفريغ المحرر.");
  });

  document.getElementById("studio-editor-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const draft = readEditorDraft();
    if (!draft.name || !draft.desc || !draft.link) {
      showToast("يرجى تعبئة اسم التطبيق والوصف ورابط التحميل.");
      return;
    }
    if (!isSafeLink(draft.link)) {
      showToast("يرجى إدخال رابط تحميل صالح.");
      return;
    }

    if (draft.id) {
      const idx = apps.findIndex((a) => a.id === draft.id);
      if (idx !== -1) apps[idx] = { ...apps[idx], ...draft };
      showToast(`تم حفظ تعديلات ${draft.name}`);
    } else {
      apps.unshift({ ...draft, id: `app-${Date.now()}`, createdAt: Date.now() });
      spotlightIndex = 0;
      showToast(draft.published ? `تم نشر ${draft.name} في المتجر!` : `تم حفظ ${draft.name} كمسودة.`);
    }
    saveApps();
    localStorage.removeItem(DRAFT_KEY);
    resetEditorForm(false);
    refreshAll();
    switchStudioTab("apps");
  });

  // تبويب النسخ الاحتياطي والإعدادات
  function renderBackupStats() {
    const pub = apps.filter((a) => a.published !== false).length;
    const shots = apps.reduce((n, a) => n + (a.screenshots?.length || 0), 0);
    document.getElementById("bk-total").textContent = String(apps.length);
    document.getElementById("bk-pub").textContent = String(pub);
    document.getElementById("bk-draft").textContent = String(apps.length - pub);
    document.getElementById("bk-shots").textContent = String(shots);

    const bytes = new Blob([localStorage.getItem(STORAGE_KEY) || ""]).size;
    const kb = Math.round(bytes / 1024);
    const maxKb = 4500;
    const pct = Math.min(100, Math.max(2, Math.round((kb / maxKb) * 100)));
    document.getElementById("storage-meter-bar").style.width = `${pct}%`;
    document.getElementById("storage-meter-text").textContent = `المستخدم محلياً: ${kb} كيلوبايت تقريباً من ${maxKb} كيلوبايت`;
  }

  document.getElementById("bk-export-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(apps, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mahmoud-store-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير النسخة الاحتياطية بنجاح.");
  });

  document.getElementById("bk-import-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed)) throw new Error("bad");
      apps = parsed.map(normalizeApp);
      saveApps();
      refreshAll();
      showToast("تم استيراد بيانات المتجر بنجاح.");
    } catch {
      showToast("ملف النسخة الاحتياطية غير صالح.");
    } finally {
      e.target.value = "";
    }
  });

  document.getElementById("bk-copy-code-btn").addEventListener("click", async () => {
    const snippet = `const DEFAULT_APPS = ${JSON.stringify(apps, null, 2)};`;
    try {
      await copyText(snippet);
      showToast("تم نسخ كود النشر للمستودع بنجاح!");
    } catch {
      showToast("تعذر النسخ التلقائي.");
    }
  });

  document.getElementById("bk-reset-btn").addEventListener("click", () => {
    apps = structuredClone(DEFAULT_APPS);
    saveApps();
    spotlightIndex = 0;
    refreshAll();
    showToast("تمت استعادة التطبيقات الافتراضية.");
  });

  function refreshAll() {
    renderSpotlight();
    renderCatalog();
    renderStudioApps();
    renderBackupStats();
  }

  // اختصارات لوحة المفاتيح
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!galleryLightbox.hidden) { galleryLightbox.hidden = true; syncBodyLock(); }
      else if (!appModal.hidden) { appModal.hidden = true; syncBodyLock(); }
      else if (!studioShell.hidden) closeStudio();
      closeMobileMenu();
    } else if (!galleryLightbox.hidden) {
      if (e.key === "ArrowLeft") { lightboxIdx = (lightboxIdx + 1) % lightboxImages.length; renderLightbox(); }
      else if (e.key === "ArrowRight") { lightboxIdx = (lightboxIdx - 1 + lightboxImages.length) % lightboxImages.length; renderLightbox(); }
    }
  });

  // فتح الاستوديو مباشرة من اختصار التطبيق المثبّت
  if (location.hash === "#studio") {
    openStudio("apps");
  }

  // استعادة المسودة غير المحفوظة إن وجدت عند فتح المحرر
  try {
    const savedDraft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
    if (savedDraft && savedDraft.name) {
      document.getElementById("ed-name").value = savedDraft.name || "";
      document.getElementById("ed-desc").value = savedDraft.desc || "";
      document.getElementById("ed-link").value = savedDraft.link || "";
    }
  } catch {}

  renderEditorLists();
  renderLivePreview();
  renderSpotlight();
  renderCatalog();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
});
