const SUPABASE_URL = "YOUR_SUPABASE_URL";
const SUPABASE_KEY = "YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY";

const configured =
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_KEY !== "YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY";

const db = configured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

const categories = [
  ["سرگرمی", "🎲"],
  ["خانه و آشپزخانه", "🏠"],
  ["خدمات", "🛠️"],
  ["وسایل نقلیه", "🚘"],
  ["املاک", "🏢"],
  ["اجتماعی", "👥"],
  ["صنعتی اداری", "🛠"],
  ["لوازم فردی", "🎒"],
  ["دیجیتال", "📱"],
  ["استخدام", "💼"]
];

let selectedCategory = "";
let authMode = "login";
let currentUser = null;
let listings = [];

const $ = id => document.getElementById(id);

function toast(message) {
  const box = $("toast");
  box.textContent = message;
  box.classList.add("show");
  setTimeout(() => box.classList.remove("show"), 2800);
}

function openModal(id) {
  $(id).classList.add("show");
}

function closeModal(id) {
  $(id).classList.remove("show");
}

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => closeModal(button.dataset.close));
});

document.querySelectorAll(".modal").forEach(modal => {
  modal.addEventListener("click", event => {
    if (event.target === modal) modal.classList.remove("show");
  });
});

function renderCategories() {
  $("categoryList").innerHTML = categories.map(([name, icon]) => `
    <button class="category-item ${selectedCategory === name ? "active" : ""}"
      data-category="${name}">
      <span class="category-icon">${icon}</span>
      <span>${name}</span>
    </button>
  `).join("");

  $("categoryField").innerHTML =
    '<option value="">انتخاب دسته‌بندی</option>' +
    categories.map(([name]) => `<option>${name}</option>`).join("");

  document.querySelectorAll("[data-category]").forEach(button => {
    button.addEventListener("click", () => {
      selectedCategory =
        selectedCategory === button.dataset.category
          ? ""
          : button.dataset.category;

      renderCategories();
      renderListings();
    });
  });
}

function renderListings() {
  const search = $("searchInput").value.trim().toLowerCase();

  const filtered = listings.filter(item => {
    const matchesCategory =
      !selectedCategory || item.category === selectedCategory;

    const matchesSearch =
      !search ||
      item.title.toLowerCase().includes(search) ||
      item.city.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  $("emptyState").style.display = filtered.length ? "none" : "block";

  $("listingGrid").innerHTML = filtered.map(item => `
    <article class="listing-card" data-id="${item.id}">
      <div class="listing-placeholder">▧</div>
      <div class="listing-info">
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.city)} · ${escapeHTML(item.category)}</p>
        <p class="listing-price">${Number(item.price) > 0
          ? Number(item.price).toLocaleString("fa-IR") + " تومان"
          : "توافقی"}</p>
      </div>
    </article>
  `).join("");

  document.querySelectorAll(".listing-card").forEach(card => {
    card.addEventListener("click", () => showDetails(card.dataset.id));
  });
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

async function loadListings() {
  if (!db) {
    listings = [];
    renderListings();
    return;
  }

  const { data, error } = await db
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    toast("دریافت آگهی‌ها ناموفق بود.");
    return;
  }

  listings = data || [];
  renderListings();
}

function showDetails(id) {
  const item = listings.find(ad => String(ad.id) === String(id));
  if (!item) return;

  $("detailContent").innerHTML = `
    <h2>${escapeHTML(item.title)}</h2>
    <p>${escapeHTML(item.category)} · ${escapeHTML(item.city)}</p>
    <h3 style="color:#e87932;margin:20px 0">
      ${Number(item.price) > 0
        ? Number(item.price).toLocaleString("fa-IR") + " تومان"
        : "توافقی"}
    </h3>
    <p style="line-height:2">${escapeHTML(item.description)}</p>
  `;

  openModal("detailModal");
}

function setAuthMode(mode) {
  authMode = mode;
  $("loginTab").classList.toggle("active", mode === "login");
  $("registerTab").classList.toggle("active", mode === "register");
  $("authSubmit").textContent = mode === "login" ? "ورود" : "ساخت حساب";
}

$("loginTab").addEventListener("click", () => setAuthMode("login"));
$("registerTab").addEventListener("click", () => setAuthMode("register"));

async function updateProfile() {
  $("authArea").hidden = !!currentUser;
  $("userArea").hidden = !currentUser;

  if (currentUser) {
    $("userEmail").textContent = currentUser.email;
    await loadMyListings();
  }
}

async function loadMyListings() {
  if (!db || !currentUser) return;

  const { data, error } = await db
    .from("listings")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) {
    toast("خطا در دریافت آگهی‌های شما");
    return;
  }

  $("myListings").innerHTML = (data || []).map(item => `
    <div class="my-ad-row">
      <span>${escapeHTML(item.title)}</span>
      <button class="delete-button" data-delete="${item.id}">حذف</button>
    </div>
  `).join("") || "<p>هنوز آگهی ثبت نکرده‌اید.</p>";

  document.querySelectorAll("[data-delete]").forEach(button => {
    button.addEventListener("click", () => deleteListing(button.dataset.delete));
  });
}

async function deleteListing(id) {
  if (!db || !currentUser) return;

  if (!confirm("این آگهی حذف شود؟")) return;

  const { error } = await db
    .from("listings")
    .delete()
    .eq("id", id)
    .eq("user_id", currentUser.id);

  if (error) {
    toast("حذف آگهی انجام نشد.");
    return;
  }

  toast("آگهی حذف شد.");
  await loadListings();
  await loadMyListings();
}

$("authForm").addEventListener("submit", async event => {
  event.preventDefault();

  if (!db) {
    toast("ابتدا اطلاعات Supabase را در کد وارد کن.");
    return;
  }

  const email = $("emailField").value.trim();
  const password = $("passwordField").value;

  const result = authMode === "login"
    ? await db.auth.signInWithPassword({ email, password })
    : await db.auth.signUp({ email, password });

  if (result.error) {
    toast(result.error.message);
    return;
  }

  if (authMode === "register" && !result.data.session) {
    toast("ثبت‌نام انجام شد؛ ایمیلت را برای تأیید بررسی کن.");
    return;
  }

  currentUser = result.data.user;
  toast(authMode === "login" ? "وارد حساب شدی." : "حساب ساخته شد.");
  await updateProfile();
});

$("logoutButton").addEventListener("click", async () => {
  if (!db) return;

  const { error } = await db.auth.signOut();
  if (error) {
    toast("خروج ناموفق بود.");
    return;
  }

  currentUser = null;
  await updateProfile();
  closeModal("profileModal");
  toast("از حساب خارج شدی.");
});

$("adForm").addEventListener("submit", async event => {
  event.preventDefault();

  if (!db) {
    toast("ابتدا Supabase را تنظیم کن.");
    return;
  }

  if (!currentUser) {
    toast("برای ثبت آگهی ابتدا وارد حساب شو.");
    closeModal("adModal");
    openModal("profileModal");
    return;
  }

  const ad = {
    title: $("titleField").value.trim(),
    category: $("categoryField").value,
    city: $("adCity").value.trim(),
    price: Number($("priceField").value) || 0,
    description: $("descField").value.trim(),
    user_id: currentUser.id
  };

  const { error } = await db.from("listings").insert(ad);

  if (error) {
    toast("ثبت آگهی انجام نشد: " + error.message);
    return;
  }

  $("adForm").reset();
  closeModal("adModal");
  toast("آگهی با موفقیت منتشر شد.");
  await loadListings();
});

$("navAdd").addEventListener("click", () => {
  if (!currentUser) {
    toast("برای ثبت آگهی وارد حساب شو.");
    openModal("profileModal");
    return;
  }
  openModal("adModal");
});

$("navProfile").addEventListener("click", async () => {
  openModal("profileModal");
  await updateProfile();
});

$("navAds").addEventListener("click", () => {
  selectedCategory = "";
  renderCategories();
  $("searchInput").value = "";
  renderListings();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

$("navCategories").addEventListener("click", () => {
  $("categories").scrollIntoView({ behavior: "smooth" });
});

$("searchButton").addEventListener("click", renderListings);
$("searchInput").addEventListener("input", renderListings);

$("cityButton").addEventListener("click", () => {
  const city = prompt("نام شهر موردنظر را وارد کن:");
  if (!city) return;

  $("cityButton").textContent = "📍 " + city;
  $("searchInput").value = city;
  renderListings();
});

$("sortButton").addEventListener("click", () => {
  listings.reverse();
  renderListings();
});

async function start() {
  renderCategories();

  if (db) {
    const { data } = await db.auth.getSession();
    currentUser = data.session?.user || null;

    db.auth.onAuthStateChange((_event, session) => {
      currentUser = session?.user || null;
      updateProfile();
    });
  }

  await updateProfile();
  await loadListings();
}

start();
