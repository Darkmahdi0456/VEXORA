"use strict";

/* =========================================
   VEXORA MARKETPLACE
   Complete JavaScript
========================================= */

const VEXORA = {
  storageKey: "vexora_listings_v3",
  favoritesKey: "vexora_favorites_v3",
  myAdsKey: "vexora_my_ads_v3",

  categories: [
    { name: "موبایل", icon: "📱" },
    { name: "کامپیوتر", icon: "💻" },
    { name: "لوازم جانبی", icon: "🎧" },
    { name: "خانه و آشپزخانه", icon: "🏠" },
    { name: "وسایل نقلیه", icon: "🚗" },
    { name: "ورزشی", icon: "⚽" },
    { name: "پوشاک", icon: "👕" },
    { name: "کتاب و آموزش", icon: "📚" },
    { name: "سایر", icon: "📦" }
  ],

  demoListings: [
    {
      id: 1001,
      title: "گوشی سامسونگ Galaxy S24 Ultra",
      price: 65000000,
      city: "تهران",
      category: "موبایل",
      description: "گوشی سالم و تمیز، همراه با لوازم جانبی. برای اطلاعات بیشتر از جزئیات آگهی استفاده کنید.",
      image: "",
      date: Date.now() - 100000,
      featured: true,
      urgent: false,
      owner: false
    },
    {
      id: 1002,
      title: "لپ‌تاپ ASUS Gaming",
      price: 48000000,
      city: "اصفهان",
      category: "کامپیوتر",
      description: "مناسب بازی و کارهای حرفه‌ای. وضعیت دستگاه مناسب است.",
      image: "",
      date: Date.now() - 200000,
      featured: false,
      urgent: true,
      owner: false
    },
    {
      id: 1003,
      title: "دوچرخه کوهستان",
      price: 8500000,
      city: "شیراز",
      category: "ورزشی",
      description: "دوچرخه کوهستان با وضعیت مناسب.",
      image: "",
      date: Date.now() - 300000,
      featured: false,
      urgent: false,
      owner: false
    },
    {
      id: 1004,
      title: "هدفون بی‌سیم",
      price: 2200000,
      city: "مشهد",
      category: "لوازم جانبی",
      description: "هدفون بی‌سیم با کیفیت صدای مناسب.",
      image: "",
      date: Date.now() - 400000,
      featured: true,
      urgent: false,
      owner: false
    },
    {
      id: 1005,
      title: "میز کار مدرن",
      price: 3200000,
      city: "کرج",
      category: "خانه و آشپزخانه",
      description: "میز کار مناسب اتاق و دفتر.",
      image: "",
      date: Date.now() - 500000,
      featured: false,
      urgent: false,
      owner: false
    },
    {
      id: 1006,
      title: "کتاب‌های آموزشی",
      price: 750000,
      city: "تهران",
      category: "کتاب و آموزش",
      description: "مجموعه کتاب‌های آموزشی در وضعیت مناسب.",
      image: "",
      date: Date.now() - 600000,
      featured: false,
      urgent: true,
      owner: false
    },
    {
      id: 1007,
      title: "کفش ورزشی",
      price: 1800000,
      city: "تبریز",
      category: "پوشاک",
      description: "کفش ورزشی مناسب استفاده روزمره.",
      image: "",
      date: Date.now() - 700000,
      featured: false,
      urgent: false,
      owner: false
    },
    {
      id: 1008,
      title: "خودروی سواری",
      price: 450000000,
      city: "تهران",
      category: "وسایل نقلیه",
      description: "آگهی نمونه برای نمایش امکانات VEXORA.",
      image: "",
      date: Date.now() - 800000,
      featured: true,
      urgent: false,
      owner: false
    }
  ]
};

/* =========================================
   STATE
========================================= */

let listings = loadListings();
let favorites = loadFavorites();
let myAds = loadMyAds();

let activeCategory = "همه";
let activeFilter = "همه";
let showFavoritesOnly = false;
let selectedImage = "";
let toastTimer = null;

/* =========================================
   HELPERS
========================================= */

function $(selector) {
  return document.querySelector(selector);
}

function $$(selector) {
  return [...document.querySelectorAll(selector)];
}

function loadJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
}

function loadListings() {
  const saved = loadJSON(VEXORA.storageKey, null);

  if (Array.isArray(saved)) {
    return saved;
  }

  return [...VEXORA.demoListings];
}

function loadFavorites() {
  const result = loadJSON(VEXORA.favoritesKey, []);
  return Array.isArray(result) ? result : [];
}

function loadMyAds() {
  const result = loadJSON(VEXORA.myAdsKey, []);
  return Array.isArray(result) ? result : [];
}

function saveData() {
  try {
    localStorage.setItem(
      VEXORA.storageKey,
      JSON.stringify(listings)
    );

    localStorage.setItem(
      VEXORA.favoritesKey,
      JSON.stringify(favorites)
    );

    localStorage.setItem(
      VEXORA.myAdsKey,
      JSON.stringify(myAds)
    );

    return true;
  } catch (error) {
    notify("فضای ذخیره‌سازی مرورگر کافی نیست.");
    return false;
  }
}

function money(value) {
  return Number(value || 0).toLocaleString("fa-IR") + " تومان";
}

function faNumber(value) {
  return Number(value || 0).toLocaleString("fa-IR");
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function notify(message) {
  const toast = $("#toast");

  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

function openModal(id) {
  const modal = document.getElementById(id);

  if (!modal) return;

  modal.classList.remove("hidden");
  document.body.classList.add("modal-open");
}

function closeModal(id) {
  const modal = document.getElementById(id);

  if (!modal) return;

  modal.classList.add("hidden");

  if (!$(".modal:not(.hidden)")) {
    document.body.classList.remove("modal-open");
  }
}

function closeAllModals() {
  $$(".modal").forEach(modal => {
    modal.classList.add("hidden");
  });

  document.body.classList.remove("modal-open");
}

/* =========================================
   CATEGORIES
========================================= */

function renderCategories() {
  const container = $("#categoryList");
  const categoryField = $("#categoryField");

  if (!container || !categoryField) return;

  container.innerHTML = `
    <button class="category ${activeCategory === "همه" ? "active" : ""}"
      data-category="همه">
      <div class="cat-icon">✦</div>
      <b>همه آگهی‌ها</b>
      <small>${faNumber(listings.length)} آگهی</small>
    </button>

    ${VEXORA.categories.map(category => {
      const count = listings.filter(
        item => item.category === category.name
      ).length;

      return `
        <button class="category ${activeCategory === category.name ? "active" : ""}"
          data-category="${escapeHTML(category.name)}">

          <div class="cat-icon">${category.icon}</div>

          <b>${escapeHTML(category.name)}</b>

          <small>${faNumber(count)} آگهی</small>
        </button>
      `;
    }).join("")}
  `;

  categoryField.innerHTML = `
    <option value="">انتخاب دسته‌بندی</option>
    ${VEXORA.categories.map(category => `
      <option value="${escapeHTML(category.name)}">
        ${escapeHTML(category.name)}
      </option>
    `).join("")}
  `;
}

/* =========================================
   LISTING FILTERS
========================================= */

function getFilteredListings() {
  const search = ($("#searchInput")?.value || "")
    .trim()
    .toLowerCase();

  const city = $("#citySelect")?.value || "";
  const sort = $("#sortSelect")?.value || "new";

  let result = [...listings];

  if (activeCategory !== "همه") {
    result = result.filter(
      item => item.category === activeCategory
    );
  }

  if (search) {
    result = result.filter(item => {
      const text = [
        item.title,
        item.description,
        item.category,
        item.city
      ].join(" ").toLowerCase();

      return text.includes(search);
    });
  }

  if (city) {
    result = result.filter(item => item.city === city);
  }

  if (activeFilter === "ویژه") {
    result = result.filter(item => item.featured);
  }

  if (activeFilter === "فوری") {
    result = result.filter(item => item.urgent);
  }

  if (activeFilter === "favorites" || showFavoritesOnly) {
    result = result.filter(
      item => favorites.includes(item.id)
    );
  }

  if (sort === "cheap") {
    result.sort((a, b) => a.price - b.price);
  } else if (sort === "expensive") {
    result.sort((a, b) => b.price - a.price);
  } else {
    result.sort((a, b) => b.date - a.date);
  }

  return result;
}

/* =========================================
   RENDER LISTINGS
========================================= */

function renderListings() {
  const container = $("#listingGrid");
  const empty = $("#emptyState");

  if (!container || !empty) return;

  const result = getFilteredListings();

  if (result.length === 0) {
    container.innerHTML = "";
    empty.classList.remove("hidden");
  } else {
    empty.classList.add("hidden");

    container.innerHTML = result.map(item => {
      const isFavorite = favorites.includes(item.id);

      const imageHTML = item.image
        ? `
          <img
            src="${escapeHTML(item.image)}"
            alt="${escapeHTML(item.title)}"
            loading="lazy">
        `
        : `<div class="image-placeholder">VEXORA</div>`;

      let badge = "";

      if (item.urgent) {
        badge = `<span class="listing-badge">فوری</span>`;
      } else if (item.featured) {
        badge = `<span class="listing-badge">✦ ویژه</span>`;
      }

      return `
        <article class="listing-card" data-card="${item.id}">

          <div class="listing-image">
            ${imageHTML}

            ${badge}

            <button
              class="favorite-btn ${isFavorite ? "active" : ""}"
              data-favorite="${item.id}"
              aria-label="علاقه‌مندی">

              ${isFavorite ? "♥" : "♡"}

            </button>
          </div>

          <div class="listing-info">

            <span class="listing-category">
              ${escapeHTML(item.category)}
            </span>

            <h3>${escapeHTML(item.title)}</h3>

            <p class="listing-price">
              ${money(item.price)}
            </p>

            <div class="listing-meta">
              <span>⌖ ${escapeHTML(item.city)}</span>
              <span>${new Date(item.date).toLocaleDateString("fa-IR")}</span>
            </div>

            <button class="details-btn" data-details="${item.id}">
              مشاهده جزئیات
            </button>

          </div>
        </article>
      `;
    }).join("");
  }

  updateCounters();
}

/* =========================================
   COUNTERS
========================================= */

function updateCounters() {
  const adCount = $("#adCount");
  const profileAds = $("#profileAds");
  const profileFavorites = $("#profileFavorites");

  if (adCount) {
    adCount.textContent = faNumber(listings.length);
  }

  if (profileAds) {
    profileAds.textContent = faNumber(myAds.length);
  }

  if (profileFavorites) {
    profileFavorites.textContent = faNumber(favorites.length);
  }
}

/* =========================================
   DETAILS MODAL
========================================= */

function showDetails(id) {
  const item = listings.find(
    listing => listing.id === Number(id)
  );

  if (!item) {
    notify("این آگهی پیدا نشد.");
    return;
  }

  const container = $("#detailContent");

  const imageHTML = item.image
    ? `
      <img class="detail-image"
        src="${escapeHTML(item.image)}"
        alt="${escapeHTML(item.title)}">
    `
    : `<div class="detail-placeholder">VEXORA</div>`;

  container.innerHTML = `
    ${imageHTML}

    <span class="detail-category">
      ${escapeHTML(item.category)}
    </span>

    <h2 class="detail-title">
      ${escapeHTML(item.title)}
    </h2>

    <div class="detail-price">
      ${money(item.price)}
    </div>

    <div class="detail-meta">
      <span>⌖ ${escapeHTML(item.city)}</span>
      <span>◷ ${new Date(item.date).toLocaleDateString("fa-IR")}</span>
      ${item.urgent ? "<span>⚡ آگهی فوری</span>" : ""}
      ${item.featured ? "<span>✦ آگهی ویژه</span>" : ""}
    </div>

    <h4>توضیحات آگهی</h4>

    <p class="detail-desc">
      ${escapeHTML(item.description)}
    </p>

    <button class="primary detail-contact" id="contactSeller">
      ارتباط با فروشنده
    </button>
  `;

  openModal("detailModal");

  $("#contactSeller").onclick = () => {
    notify("گفت‌وگوی آنلاین در نسخه بعدی اضافه می‌شود.");
  };
}

/* =========================================
   FAVORITES
========================================= */

function toggleFavorite(id) {
  id = Number(id);

  if (favorites.includes(id)) {
    favorites = favorites.filter(item => item !== id);
    notify("از علاقه‌مندی‌ها حذف شد.");
  } else {
    favorites.push(id);
    notify("به علاقه‌مندی‌ها اضافه شد.");
  }

  saveData();
  renderListings();
}

function toggleFavoritesPage() {
  showFavoritesOnly = !showFavoritesOnly;

  activeFilter = showFavoritesOnly
    ? "favorites"
    : "همه";

  updateChips();
  renderListings();

  document.querySelector("#listings")
    ?.scrollIntoView({ behavior: "smooth" });
}

/* =========================================
   ADD LISTING
========================================= */

function openAddListing() {
  selectedImage = "";

  $("#adForm").reset();
  $("#uploadText").textContent = "انتخاب تصویر آگهی";

  openModal("adModal");
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;

    reader.readAsDataURL(file);
  });
}

async function submitListing(event) {
  event.preventDefault();

  const title = $("#titleField").value.trim();
  const category = $("#categoryField").value;
  const city = $("#adCity").value;
  const price = Number($("#priceField").value);
  const description = $("#descField").value.trim();
  const file = $("#imageField").files[0];
  const urgent = $("#urgentField").checked;

  if (!title || !category || !city || !description) {
    notify("لطفاً تمام اطلاعات را وارد کن.");
    return;
  }

  if (!Number.isFinite(price) || price < 0) {
    notify("قیمت واردشده معتبر نیست.");
    return;
  }

  let image = "";

  if (file) {
    if (!file.type.startsWith("image/")) {
      notify("فایل انتخاب‌شده تصویر نیست.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      notify("حجم تصویر باید حداکثر ۲ مگابایت باشد.");
      return;
    }

    try {
      image = await readImage(file);
    } catch (error) {
      notify("خواندن تصویر ناموفق بود.");
      return;
    }
  }

  const newListing = {
    id: Date.now(),
    title,
    category,
    city,
    price,
    description,
    image,
    date: Date.now(),
    featured: false,
    urgent,
    owner: true
  };

  listings.unshift(newListing);
  myAds.push(newListing.id);

  if (!saveData()) {
    listings.shift();
    myAds.pop();
    return;
  }

  closeModal("adModal");

  activeCategory = "همه";
  activeFilter = "همه";
  showFavoritesOnly = false;

  $("#searchInput").value = "";
  $("#citySelect").value = "";
  $("#sortSelect").value = "new";

  updateChips();
  renderCategories();
  renderListings();

  notify("آگهی با موفقیت ثبت شد.");

  document.querySelector("#listings")
    ?.scrollIntoView({ behavior: "smooth" });
}

/* =========================================
   SEARCH AND FILTERS
========================================= */

function updateChips() {
  $$(".chip").forEach(button => {
    const filter = button.dataset.filter;

    button.classList.toggle(
      "selected",
      filter === activeFilter
    );
  });
}

function setupFilters() {
  $("#searchInput").addEventListener(
    "input",
    renderListings
  );

  $("#searchBtn").addEventListener("click", () => {
    renderListings();

    document.querySelector("#listings")
      ?.scrollIntoView({ behavior: "smooth" });
  });

  $("#sortSelect").addEventListener(
    "change",
    renderListings
  );

  $("#citySelect").addEventListener(
    "change",
    renderListings
  );

  $("#resetFilters").addEventListener("click", () => {
    activeCategory = "همه";
    activeFilter = "همه";
    showFavoritesOnly = false;

    $("#searchInput").value = "";
    $("#citySelect").value = "";
    $("#sortSelect").value = "new";

    updateChips();
    renderCategories();
    renderListings();
  });

  $$(".chip").forEach(button => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      showFavoritesOnly = activeFilter === "favorites";

      updateChips();
      renderListings();
    });
  });
}

/* =========================================
   EVENT LISTENERS
========================================= */

function setupEvents() {

  $("#openAd").addEventListener(
    "click",
    openAddListing
  );

  $("#ctaAd").addEventListener(
    "click",
    openAddListing
  );

  $("#adForm").addEventListener(
    "submit",
    submitListing
  );

  $("#favoritesBtn").addEventListener(
    "click",
    toggleFavoritesPage
  );

  $("#profileBtn")?.addEventListener("click", () => {
    updateCounters();
    openModal("profileModal");
  });

  $("#profileMyAds")?.addEventListener("click", () => {
    closeModal("profileModal");

    activeCategory = "همه";
    activeFilter = "all-my-ads";

    const mine = new Set(myAds);

    $("#searchInput").value = "";
    $("#citySelect").value = "";

    renderListings();

    // فقط آگهی‌های ثبت‌شده در همین مرورگر
    const myListings = listings.filter(
      item => mine.has(item.id)
    );

    const container = $("#listingGrid");
    const empty = $("#emptyState");

    if (myListings.length === 0) {
      container.innerHTML = "";
      empty.classList.remove("hidden");
      notify("هنوز آگهی‌ای ثبت نکرده‌ای.");
    } else {
      empty.classList.add("hidden");
      renderCustomListings(myListings);
    }

    document.querySelector("#listings")
      ?.scrollIntoView({ behavior: "smooth" });
  });

  $("#imageField").addEventListener("change", event => {
    const file = event.target.files[0];

    if (!file) {
      $("#uploadText").textContent = "انتخاب تصویر آگهی";
      return;
    }

    if (!file.type.startsWith("image/")) {
      event.target.value = "";
      notify("لطفاً یک تصویر انتخاب کن.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      event.target.value = "";
      notify("حجم تصویر بیشتر از ۲ مگابایت است.");
      return;
    }

    $("#uploadText").textContent = file.name;
  });

  $("#menuBtn").addEventListener("click", () => {
    $("#navigation").classList.toggle("open");
  });

  $$("#navigation a").forEach(link => {
    link.addEventListener("click", () => {
      $("#navigation").classList.remove("open");
    });
  });

  document.addEventListener("click", event => {
    const favoriteButton = event.target.closest("[data-favorite]");

    if (favoriteButton) {
      event.preventDefault();
      event.stopPropagation();

      toggleFavorite(favoriteButton.dataset.favorite);
      return;
    }

    const detailsButton = event.target.closest("[data-details]");

    if (detailsButton) {
      showDetails(detailsButton.dataset.details);
      return;
    }

    const categoryButton = event.target.closest("[data-category]");

    if (categoryButton) {
      activeCategory = categoryButton.dataset.category;

      renderCategories();
      renderListings();

      document.querySelector("#listings")
        ?.scrollIntoView({ behavior: "smooth" });

      return;
    }

    const card = event.target.closest("[data-card]");

    if (card && !event.target.closest("button")) {
      showDetails(card.dataset.card);
      return;
    }

    const closeButton = event.target.closest("[data-close]");

    if (closeButton) {
      closeModal(closeButton.dataset.close);
    }
  });

  $$(".modal").forEach(modal => {
    modal.addEventListener("click", event => {
      if (event.target === modal) {
        closeModal(modal.id);
      }
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeAllModals();
      $("#navigation").classList.remove("open");
    }
  });
}

/* =========================================
   CUSTOM LISTINGS
========================================= */

function renderCustomListings(items) {
  const container = $("#listingGrid");

  container.innerHTML = items.map(item => {
    const isFavorite = favorites.includes(item.id);

    return `
      <article class="listing-card" data-card="${item.id}">
        <div class="listing-image">
          ${
            item.image
              ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}">`
              : `<div class="image-placeholder">VEXORA</div>`
          }

          <button class="favorite-btn ${isFavorite ? "active" : ""}"
            data-favorite="${item.id}">
            ${isFavorite ? "♥" : "♡"}
          </button>
        </div>

        <div class="listing-info">
          <span class="listing-category">${escapeHTML(item.category)}</span>
          <h3>${escapeHTML(item.title)}</h3>
          <p class="listing-price">${money(item.price)}</p>

          <div class="listing-meta">
            <span>⌖ ${escapeHTML(item.city)}</span>
            <span>${new Date(item.date).toLocaleDateString("fa-IR")}</span>
          </div>

          <button class="details-btn" data-details="${item.id}">
            مشاهده جزئیات
          </button>
        </div>
      </article>
    `;
  }).join("");
}

/* =========================================
   INITIALIZATION
========================================= */

function initVexora() {
  renderCategories();
  setupFilters();
  setupEvents();
  renderListings();
  updateCounters();

  console.log("VEXORA Marketplace is ready.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initVexora);
} else {
  initVexora();
}
