const STORAGE_KEY = "mahmoud_store_apps_v3";
const FAVS_KEY = "mahmoud_store_favs_v1";

const DEFAULT_APPS = [
  {
    id: "darb-iraq",
    name: "درب العراق",
    category: "خرائط وملاحة",
    tagline: "طريقك · دليلك · أمانك",
    badge: "متاح مجاناً",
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
  return String(value).replace(/[&<>"']/g, (ch) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return map[ch];
  });
}

function isSafeUrl(url) {
  if (!url) return false;
  if (url.startsWith("assets/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function loadApps() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(raw) || raw.length === 0) return structuredClone(DEFAULT_APPS);
    return raw.map((item) => {
      const base = DEFAULT_APPS.find((d) => d.id === item.id) || {};
      return {
        ...base,
        ...item,
        icon: item.icon || base.icon || "",
        screenshots: Array.isArray(item.screenshots) ? item.screenshots : base.screenshots || [],
        features: Array.isArray(item.features) ? item.features : base.features || [],
        highlights: Array.isArray(item.highlights) ? item.highlights : base.highlights || []
      };
    });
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
  const managerModal = document.getElementById("manager-modal");

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  function saveApps() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
  }

  function saveFavs() {
    localStorage.setItem(FAVS_KEY, JSON.stringify(favs));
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
    const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
    scrollProgress.style.transform = `scaleX(${ratio})`;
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
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.1 }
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

  // تحديث الإحصائيات
  function updateStats() {
    const totalScreens = apps.reduce((acc, a) => acc + (a.screenshots?.length || 0), 0);
    const validFavs = favs.filter((id) => apps.some((a) => a.id === id)).length;
    document.getElementById("stat-total").textContent = String(apps.length);
    document.getElementById("stat-screens").textContent = String(totalScreens);
    document.getElementById("stat-favs").textContent = String(validFavs);
    document.getElementById("fav-filter-count").textContent = String(validFavs);
  }

  // عرض التطبيق المميز
  function renderSpotlight() {
    if (!apps.length) return;
    if (spotlightIndex >= apps.length) spotlightIndex = 0;
    const app = apps[spotlightIndex];

    spotlightCard.classList.add("is-switching");
    setTimeout(() => {
      document.getElementById("spotlight-cat").textContent = app.category;
      const iconEl = document.getElementById("spotlight-icon");
      if (isSafeUrl(app.icon)) {
        iconEl.src = app.icon;
        iconEl.style.display = "block";
      } else {
        iconEl.src = "assets/darb-iraq.png";
      }
      iconEl.alt = `أيقونة ${app.name}`;
      document.getElementById("spotlight-title").textContent = app.name;
      document.getElementById("spotlight-tagline").textContent = app.tagline || app.category;
      document.getElementById("spotlight-desc").textContent = app.desc;

      const dl = document.getElementById("spotlight-download");
      dl.href = isSafeUrl(app.link) ? app.link : "#";
      dl.onclick = () => showToast(`جاري فتح رابط تحميل ${app.name}`);

      const highlightsWrap = document.getElementById("spotlight-highlights");
      const chips = app.highlights?.length ? app.highlights : [app.category, app.badge || "متاح للتحميل"];
      highlightsWrap.innerHTML = chips.slice(0, 4).map((c) => `<span class="highlight-chip">${escapeHtml(c)}</span>`).join("");

      const s1 = document.getElementById("spotlight-screen-1");
      const s2 = document.getElementById("spotlight-screen-2");
      const shots = app.screenshots || [];
      s1.src = isSafeUrl(shots[0]) ? shots[0] : (isSafeUrl(app.icon) ? app.icon : "assets/darb-screen-1.jpg");
      s1.alt = `معاينة ${app.name}`;
      s2.src = isSafeUrl(shots[1]) ? shots[1] : s1.src;
      s2.alt = `لقطة ثانية من ${app.name}`;

      document.getElementById("spotlight-details-btn").onclick = () => openAppModal(app.id);
      spotlightCard.classList.remove("is-switching");
    }, 120);

    spotlightTabs.innerHTML = apps
      .slice(0, 5)
      .map(
        (a, i) => `
        <button type="button" class="spotlight-tab ${i === spotlightIndex ? "active" : ""}" data-spot-idx="${i}" role="tab" aria-selected="${i === spotlightIndex}">
          ${isSafeUrl(a.icon) ? `<img src="${escapeHtml(a.icon)}" alt="" />` : ""}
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

  // رسم بطاقات التطبيقات
  function renderCatalog() {
    const query = searchInput.value.trim().toLowerCase();
    searchClear.hidden = !query;

    let list = apps.filter((a) => {
      const catMatch =
        activeCategory === "الكل" ||
        (activeCategory === "المفضلة" ? favs.includes(a.id) : a.category === activeCategory);
      const hay = `${a.name} ${a.tagline || ""} ${a.desc} ${a.category}`.toLowerCase();
      return catMatch && (!query || hay.includes(query));
    });

    const sortBy = sortSelect.value;
    if (sortBy === "newest") {
      list = [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } else if (sortBy === "name") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, "ar"));
    }

    appsGrid.innerHTML = list
      .map((a) => {
        const isFav = favs.includes(a.id);
        const shots = (a.screenshots || []).filter(isSafeUrl).slice(0, 4);
        const iconMarkup = isSafeUrl(a.icon)
          ? `<img src="${escapeHtml(a.icon)}" alt="أيقونة ${escapeHtml(a.name)}" class="app-card-icon" />`
          : `<div class="app-card-icon" aria-hidden="true">${escapeHtml((a.name || "ت").charAt(0))}</div>`;

        const screensMarkup = shots.length
          ? `<div class="card-screens-strip" aria-label="معاينة لقطات ${escapeHtml(a.name)}">
              ${shots
                .map(
                  (src, idx) =>
                    `<button type="button" class="card-screen-thumb" data-open-gallery="${escapeHtml(a.id)}" data-shot-idx="${idx}" aria-label="تكبير لقطة ${idx + 1} من ${escapeHtml(a.name)}">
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
                ${iconMarkup}
                <div class="app-card-title-wrap">
                  <h3>${escapeHtml(a.name)}</h3>
                  <div class="app-card-meta">
                    <span class="tag">${escapeHtml(a.category)}</span>
                    ${a.badge ? `<span class="tag tag-muted">${escapeHtml(a.badge)}</span>` : ""}
                  </div>
                </div>
              </div>
              <button
                type="button"
                class="fav-toggle ${isFav ? "is-fav" : ""}"
                data-fav-id="${escapeHtml(a.id)}"
                aria-label="${isFav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}"
                title="${isFav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="M12 20.5l-7.2-6.8A4.8 4.8 0 0 1 11.6 7l.4.4.4-.4a4.8 4.8 0 0 1 6.8 6.7L12 20.5z" stroke-linejoin="round" />
                </svg>
              </button>
            </div>

            ${screensMarkup}

            <p class="app-card-desc">${escapeHtml(a.desc)}</p>

            <div class="app-card-actions">
              <a
                href="${escapeHtml(isSafeUrl(a.link) ? a.link : "#")}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-primary"
              >
                <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">
                  <path d="M12 3v12m0 0l-5-5m5 5l5-5M5 20h14" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <span>تحميل</span>
              </a>
              <button type="button" class="btn btn-secondary" data-open-app="${escapeHtml(a.id)}">التفاصيل</button>
              <button type="button" class="fav-toggle" data-copy-app="${escapeHtml(a.id)}" aria-label="نسخ رابط ${escapeHtml(a.name)}" title="نسخ الرابط">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                  <rect x="9" y="9" width="12" height="12" rx="2.2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" stroke-linecap="round" />
                </svg>
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    emptyState.hidden = list.length > 0;
    if (list.length === 0) {
      emptyStateText.textContent =
        activeCategory === "المفضلة"
          ? "لم تُضف أي تطبيق إلى المفضلة بعد. اضغط على أيقونة القلب لحفظ تطبيقاتك المفضلة."
          : "جرّب تعديل كلمة البحث أو اختيار تصنيف آخر لعرض التطبيقات المتاحة.";
    }

    appsGrid.querySelectorAll("[data-open-app]").forEach((btn) => {
      btn.addEventListener("click", () => openAppModal(btn.dataset.openApp));
    });

    appsGrid.querySelectorAll("[data-fav-id]").forEach((btn) => {
      btn.addEventListener("click", () => toggleFav(btn.dataset.favId));
    });

    appsGrid.querySelectorAll("[data-copy-app]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const app = apps.find((a) => a.id === btn.dataset.copyApp);
        if (!app || !app.link) return;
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
        if (!app || !app.screenshots?.length) return;
        openLightbox(app.screenshots.filter(isSafeUrl), Number(btn.dataset.shotIdx || 0));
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
    if (currentModalAppId === id && !appModal.hidden) {
      updateModalFavButton(id);
    }
  }

  // البحث والترتيب والتصنيفات
  searchInput.addEventListener("input", renderCatalog);
  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    renderCatalog();
    searchInput.focus();
  });
  sortSelect.addEventListener("change", renderCatalog);

  document.getElementById("category-filters").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    activeCategory = btn.dataset.category;
    document.querySelectorAll(".filter-pill").forEach((p) => {
      const active = p === btn;
      p.classList.toggle("active", active);
      p.setAttribute("aria-selected", String(active));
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
    const isFav = favs.includes(id);
    document.getElementById("modal-fav-label").textContent = isFav ? "إزالة من المفضلة" : "إضافة إلى المفضلة";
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
    icon.src = isSafeUrl(app.icon) ? app.icon : "assets/darb-iraq.png";
    icon.alt = `أيقونة ${app.name}`;

    const badges = [app.category, app.badge, "رابط مباشر"].filter(Boolean);
    document.getElementById("modal-badges").innerHTML = badges
      .map((b) => `<span class="tag">${escapeHtml(b)}</span>`)
      .join("");

    const dl = document.getElementById("modal-download");
    dl.href = isSafeUrl(app.link) ? app.link : "#";

    updateModalFavButton(id);

    const featWrap = document.getElementById("modal-features-wrap");
    const featList = document.getElementById("modal-features");
    if (app.features?.length) {
      featWrap.hidden = false;
      featList.innerHTML = app.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("");
    } else {
      featWrap.hidden = true;
    }

    const galWrap = document.getElementById("modal-gallery-wrap");
    const galGrid = document.getElementById("modal-screenshots");
    const shots = (app.screenshots || []).filter(isSafeUrl);
    if (shots.length) {
      galWrap.hidden = false;
      galGrid.innerHTML = shots
        .map(
          (src, idx) =>
            `<button type="button" class="screenshot-item" data-modal-shot="${idx}" aria-label="تكبير لقطة ${idx + 1}">
              <img src="${escapeHtml(src)}" alt="لقطة شاشة ${idx + 1} من ${escapeHtml(app.name)}" loading="lazy" />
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

  function closeModal(overlay) {
    overlay.hidden = true;
    if (appModal.hidden && galleryLightbox.hidden && managerModal.hidden) {
      document.body.style.overflow = "";
    }
  }

  document.getElementById("app-modal-close").addEventListener("click", () => closeModal(appModal));
  appModal.addEventListener("click", (e) => {
    if (e.target === appModal) closeModal(appModal);
  });

  document.getElementById("modal-fav-btn").addEventListener("click", () => {
    if (currentModalAppId) toggleFav(currentModalAppId);
  });

  document.getElementById("modal-copy-btn").addEventListener("click", async () => {
    const app = apps.find((a) => a.id === currentModalAppId);
    if (!app?.link) return;
    try {
      await copyText(app.link);
      showToast(`تم نسخ رابط تحميل ${app.name}`);
    } catch {
      showToast("تعذر نسخ الرابط.");
    }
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
    document.body.style.overflow = "hidden";
  }

  document.getElementById("lightbox-close").addEventListener("click", () => closeModal(galleryLightbox));
  galleryLightbox.addEventListener("click", (e) => {
    if (e.target === galleryLightbox) closeModal(galleryLightbox);
  });
  document.getElementById("lightbox-prev").addEventListener("click", () => {
    lightboxIdx = (lightboxIdx - 1 + lightboxImages.length) % lightboxImages.length;
    renderLightbox();
  });
  document.getElementById("lightbox-next").addEventListener("click", () => {
    lightboxIdx = (lightboxIdx + 1) % lightboxImages.length;
    renderLightbox();
  });

  // لوحة الإدارة المحلية المحسّنة
  const managerForm = document.getElementById("manager-form");
  const editAppIdInput = document.getElementById("edit-app-id");
  const managerFormHeading = document.getElementById("manager-form-heading");
  const managerSubmitBtn = document.getElementById("manager-submit-btn");
  const managerCancelEdit = document.getElementById("manager-cancel-edit");

  function openManager() {
    closeMobileMenu();
    renderManagerList();
    managerModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  document.getElementById("manager-open-btn").addEventListener("click", openManager);
  document.getElementById("mobile-manager-btn").addEventListener("click", openManager);
  document.getElementById("manager-close").addEventListener("click", () => closeModal(managerModal));
  managerModal.addEventListener("click", (e) => {
    if (e.target === managerModal) closeModal(managerModal);
  });

  function resetManagerForm() {
    editAppIdInput.value = "";
    managerForm.reset();
    managerFormHeading.textContent = "إضافة تطبيق جديد";
    managerSubmitBtn.textContent = "إضافة التطبيق";
    managerCancelEdit.hidden = true;
  }

  managerCancelEdit.addEventListener("click", resetManagerForm);

  function renderManagerList() {
    document.getElementById("manager-count").textContent = String(apps.length);
    const wrap = document.getElementById("manager-list");
    wrap.innerHTML = apps
      .map(
        (a) => `
        <div class="manager-row">
          <div class="manager-row-info">
            ${isSafeUrl(a.icon) ? `<img src="${escapeHtml(a.icon)}" alt="" />` : ""}
            <div class="manager-row-text">
              <strong>${escapeHtml(a.name)}</strong>
              <small>${escapeHtml(a.category)}</small>
            </div>
          </div>
          <div class="manager-row-actions">
            <button type="button" class="btn-chip" data-edit-id="${escapeHtml(a.id)}">تعديل</button>
            <button type="button" class="btn-chip danger-chip" data-del-id="${escapeHtml(a.id)}">حذف</button>
          </div>
        </div>`
      )
      .join("");

    wrap.querySelectorAll("[data-edit-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const app = apps.find((a) => a.id === btn.dataset.editId);
        if (!app) return;
        editAppIdInput.value = app.id;
        document.getElementById("app-name").value = app.name;
        document.getElementById("app-category").value = app.category;
        document.getElementById("app-tagline").value = app.tagline || "";
        document.getElementById("app-badge").value = app.badge || "";
        document.getElementById("app-desc").value = app.desc;
        document.getElementById("app-link").value = app.link;
        document.getElementById("app-icon").value = isSafeUrl(app.icon) && app.icon.startsWith("http") ? app.icon : "";
        document.getElementById("app-features").value = (app.features || []).join("\n");
        managerFormHeading.textContent = `تعديل تطبيق: ${app.name}`;
        managerSubmitBtn.textContent = "حفظ التعديلات";
        managerCancelEdit.hidden = false;
        managerForm.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    wrap.querySelectorAll("[data-del-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.delId;
        apps = apps.filter((a) => a.id !== id);
        favs = favs.filter((f) => f !== id);
        saveApps();
        saveFavs();
        renderSpotlight();
        renderCatalog();
        renderManagerList();
        showToast("تم حذف التطبيق من القائمة المحلية.");
      });
    });
  }

  managerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("app-name").value.trim();
    const category = document.getElementById("app-category").value;
    const tagline = document.getElementById("app-tagline").value.trim();
    const badge = document.getElementById("app-badge").value.trim();
    const desc = document.getElementById("app-desc").value.trim();
    const link = document.getElementById("app-link").value.trim();
    const icon = document.getElementById("app-icon").value.trim();
    const features = document
      .getElementById("app-features")
      .value.split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!name || !desc || !link) {
      showToast("يرجى تعبئة اسم التطبيق والوصف ورابط التحميل.");
      return;
    }
    if (!isSafeUrl(link)) {
      showToast("يرجى إدخال رابط تحميل صالح.");
      return;
    }
    if (icon && !isSafeUrl(icon)) {
      showToast("يرجى إدخال رابط أيقونة صالح.");
      return;
    }

    const editId = editAppIdInput.value;
    if (editId) {
      const idx = apps.findIndex((a) => a.id === editId);
      if (idx !== -1) {
        apps[idx] = {
          ...apps[idx],
          name,
          category,
          tagline,
          badge,
          desc,
          link,
          icon: icon || apps[idx].icon,
          features
        };
      }
      showToast(`تم حفظ تعديلات ${name}.`);
    } else {
      apps.unshift({
        id: `app-${Date.now()}`,
        name,
        category,
        tagline,
        badge: badge || "جديد",
        desc,
        link,
        icon: icon || "assets/darb-iraq.png",
        screenshots: [],
        features,
        highlights: [category, badge || "متاح للتحميل"],
        createdAt: Date.now()
      });
      spotlightIndex = 0;
      showToast(`تمت إضافة ${name} بنجاح.`);
    }

    saveApps();
    resetManagerForm();
    renderSpotlight();
    renderCatalog();
    renderManagerList();
  });

  // تصدير واستيراد نسخة احتياطية
  document.getElementById("export-json-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(apps, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mahmoud-store-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("تم تصدير النسخة الاحتياطية بنجاح.");
  });

  document.getElementById("import-json-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error("invalid");
      apps = parsed;
      saveApps();
      renderSpotlight();
      renderCatalog();
      renderManagerList();
      showToast("تم استيراد بيانات التطبيقات بنجاح.");
    } catch {
      showToast("ملف النسخة الاحتياطية غير صالح.");
    } finally {
      e.target.value = "";
    }
  });

  document.getElementById("reset-default-btn").addEventListener("click", () => {
    apps = structuredClone(DEFAULT_APPS);
    saveApps();
    spotlightIndex = 0;
    renderSpotlight();
    renderCatalog();
    renderManagerList();
    showToast("تمت استعادة التطبيقات الافتراضية.");
  });

  // اختصارات لوحة المفاتيح
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!galleryLightbox.hidden) closeModal(galleryLightbox);
      else if (!managerModal.hidden) closeModal(managerModal);
      else if (!appModal.hidden) closeModal(appModal);
      closeMobileMenu();
    } else if (!galleryLightbox.hidden) {
      if (e.key === "ArrowLeft") {
        lightboxIdx = (lightboxIdx + 1) % lightboxImages.length;
        renderLightbox();
      } else if (e.key === "ArrowRight") {
        lightboxIdx = (lightboxIdx - 1 + lightboxImages.length) % lightboxImages.length;
        renderLightbox();
      }
    }
  });

  renderSpotlight();
  renderCatalog();
});
