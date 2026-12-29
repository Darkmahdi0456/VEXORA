/* =====================================
   VEXORA - Marketplace
   Complete JavaScript
===================================== */

"use strict";

const VEXORA = {
    storageKey: "vexora_listings",
    favoritesKey: "vexora_favorites",

    demoListings: [
        {
            id: 1,
            title: "گوشی سامسونگ Galaxy S24 Ultra",
            price: 65000000,
            city: "تهران",
            category: "موبایل",
            description: "گوشی سالم و تمیز، همراه با لوازم جانبی.",
            image: "",
            date: Date.now() - 100000
        },
        {
            id: 2,
            title: "لپ‌تاپ ASUS Gaming",
            price: 48000000,
            city: "اصفهان",
            category: "کامپیوتر",
            description: "مناسب بازی و کارهای حرفه‌ای.",
            image: "",
            date: Date.now() - 200000
        },
        {
            id: 3,
            title: "دوچرخه کوهستان",
            price: 8500000,
            city: "شیراز",
            category: "ورزشی",
            description: "دوچرخه سالم با وضعیت مناسب.",
            image: "",
            date: Date.now() - 300000
        },
        {
            id: 4,
            title: "هدفون بی‌سیم",
            price: 2200000,
            city: "مشهد",
            category: "لوازم جانبی",
            description: "هدفون بی‌سیم با کیفیت صدای خوب.",
            image: "",
            date: Date.now() - 400000
        }
    ]
};

let listings = loadListings();
let favorites = loadFavorites();

let activeCategory = "همه";
let showFavoritesOnly = false;
let selectedImage = "";

/* ---------- Helpers ---------- */

function $(selector) {
    return document.querySelector(selector);
}

function $$(selector) {
    return document.querySelectorAll(selector);
}

function loadListings() {
    try {
        const saved = localStorage.getItem(VEXORA.storageKey);
        return saved ? JSON.parse(saved) : VEXORA.demoListings;
    } catch (error) {
        return VEXORA.demoListings;
    }
}

function loadFavorites() {
    try {
        return JSON.parse(
            localStorage.getItem(VEXORA.favoritesKey) || "[]"
        );
    } catch (error) {
        return [];
    }
}

function saveData() {
    localStorage.setItem(
        VEXORA.storageKey,
        JSON.stringify(listings)
    );

    localStorage.setItem(
        VEXORA.favoritesKey,
        JSON.stringify(favorites)
    );
}

function money(value) {
    return Number(value || 0).toLocaleString("fa-IR") + " تومان";
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

function notify(message) {
    let toast = $("#vexora-toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "vexora-toast";
        toast.style.cssText = `
            position:fixed;
            bottom:25px;
            right:50%;
            transform:translateX(50%);
            background:#171717;
            color:white;
            padding:13px 22px;
            border-radius:12px;
            z-index:99999;
            font-size:14px;
            box-shadow:0 5px 25px #0003;
            max-width:90%;
            text-align:center;
        `;
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.display = "block";

    clearTimeout(window.vexoraToastTimer);

    window.vexoraToastTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 2500);
}

/* ---------- Listing Rendering ---------- */

function renderListings() {
    const container =
        $("#listings") ||
        $("#products") ||
        $("#adsContainer") ||
        $(".listings-grid") ||
        $(".products-grid");

    if (!container) {
        console.warn("VEXORA: محل نمایش آگهی‌ها پیدا نشد.");
        return;
    }

    const searchValue = (
        $("#searchInput")?.value ||
        $("#search")?.value ||
        ""
    ).trim().toLowerCase();

    const cityValue =
        $("#cityFilter")?.value ||
        $("#city")?.value ||
        "همه";

    const sortValue =
        $("#sortFilter")?.value ||
        $("#sort")?.value ||
        "newest";

    let result = [...listings];

    if (activeCategory !== "همه") {
        result = result.filter(
            item => item.category === activeCategory
        );
    }

    if (searchValue) {
        result = result.filter(item => {
            const text = (
                item.title + " " +
                item.description + " " +
                item.category + " " +
                item.city
            ).toLowerCase();

            return text.includes(searchValue);
        });
    }

    if (cityValue !== "همه" && cityValue !== "") {
        result = result.filter(
            item => item.city === cityValue
        );
    }

    if (showFavoritesOnly) {
        result = result.filter(
            item => favorites.includes(item.id)
        );
    }

    if (sortValue === "cheap") {
        result.sort((a, b) => a.price - b.price);
    } else if (sortValue === "expensive") {
        result.sort((a, b) => b.price - a.price);
    } else {
        result.sort((a, b) => b.date - a.date);
    }

    if (result.length === 0) {
        container.innerHTML = `
            <div class="vexora-empty">
                <h3>آگهی‌ای پیدا نشد!</h3>
                <p>عبارت جستجو یا فیلترها را تغییر بده.</p>
            </div>
        `;
        updateCounters();
        return;
    }

    container.innerHTML = result.map(item => {
        const isFavorite = favorites.includes(item.id);

        return `
            <article class="listing-card" data-id="${item.id}">
                <div class="listing-image">
                    ${
                        item.image
                        ? `<img src="${escapeHTML(item.image)}"
                             alt="${escapeHTML(item.title)}">`
                        : `<div class="image-placeholder">VEXORA</div>`
                    }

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
                        <span>${escapeHTML(item.city)}</span>
                        <span>${new Date(item.date).toLocaleDateString("fa-IR")}</span>
                    </div>

                    <button class="details-btn"
                        data-details="${item.id}">
                        مشاهده آگهی
                    </button>
                </div>
            </article>
        `;
    }).join("");

    updateCounters();
}

/* ---------- Details ---------- */

function showDetails(id) {
    const item = listings.find(
        listing => listing.id === Number(id)
    );

    if (!item) return;

    const oldModal = $("#vexora-details");
    if (oldModal) oldModal.remove();

    const modal = document.createElement("div");
    modal.id = "vexora-details";

    modal.style.cssText = `
        position:fixed;
        inset:0;
        background:#000b;
        z-index:9999;
        display:flex;
        align-items:center;
        justify-content:center;
        padding:18px;
        overflow:auto;
    `;

    modal.innerHTML = `
        <div style="
            background:white;
            color:#171717;
            width:100%;
            max-width:480px;
            border-radius:18px;
            padding:22px;
            max-height:90vh;
            overflow:auto;
            direction:rtl;
        ">
            <button id="closeDetails"
                style="float:left;border:0;background:#eee;
                border-radius:8px;padding:8px 13px;">
                بستن
            </button>

            ${
                item.image
                ? `<img src="${escapeHTML(item.image)}"
                    style="width:100%;height:220px;
                    object-fit:cover;border-radius:12px;">`
                : `<div style="height:150px;background:#eee;
                    display:grid;place-items:center;
                    border-radius:12px;">VEXORA</div>`
            }

            <h2>${escapeHTML(item.title)}</h2>

            <h3 style="color:#639b00;">
                ${money(item.price)}
            </h3>

            <p><b>شهر:</b> ${escapeHTML(item.city)}</p>
            <p><b>دسته‌بندی:</b> ${escapeHTML(item.category)}</p>

            <hr>

            <p>${escapeHTML(item.description)}</p>

            <button id="contactSeller"
                style="width:100%;padding:14px;
                background:#b7f34a;border:0;
                border-radius:10px;font-weight:bold;">
                ارتباط با فروشنده
            </button>
        </div>
    `;

    document.body.appendChild(modal);

    $("#closeDetails").onclick = () => modal.remove();

    modal.addEventListener("click", event => {
        if (event.target === modal) modal.remove();
    });

    $("#contactSeller").onclick = () => {
        notify("بخش گفت‌وگو در نسخه فعلی فعال نیست.");
    };
}

/* ---------- Favorites ---------- */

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

/* ---------- Add Listing ---------- */

function openAddListing() {
    const modal = document.createElement("div");

    modal.id = "vexora-add-modal";

    modal.style.cssText = `
        position:fixed;
        inset:0;
        background:#000b;
        z-index:10000;
        display:flex;
        justify-content:center;
        align-items:center;
        padding:15px;
        overflow:auto;
    `;

    modal.innerHTML = `
        <form id="addListingForm" style="
            background:white;
            color:#171717;
            padding:22px;
            border-radius:18px;
            width:100%;
            max-width:450px;
            direction:rtl;
            max-height:90vh;
            overflow:auto;
        ">
            <h2>ثبت آگهی جدید</h2>

            <label>عنوان آگهی</label>
            <input id="newTitle" required maxlength="80"
                placeholder="مثلاً گوشی سامسونگ"
                style="width:100%;padding:12px;margin:8px 0 15px;">

            <label>قیمت به تومان</label>
            <input id="newPrice" type="number" min="0"
                required placeholder="مثلاً 15000000"
                style="width:100%;padding:12px;margin:8px 0 15px;">

            <label>شهر</label>
            <select id="newCity" required
                style="width:100%;padding:12px;margin:8px 0 15px;">
                <option value="">انتخاب شهر</option>
                <option>تهران</option>
                <option>مشهد</option>
                <option>اصفهان</option>
                <option>شیراز</option>
                <option>تبریز</option>
                <option>کرج</option>
                <option>اهواز</option>
                <option>قم</option>
                <option>رشت</option>
                <option>سایر</option>
            </select>

            <label>دسته‌بندی</label>
            <select id="newCategory" required
                style="width:100%;padding:12px;margin:8px 0 15px;">
                <option value="">انتخاب دسته‌بندی</option>
                <option>موبایل</option>
                <option>کامپیوتر</option>
                <option>لوازم جانبی</option>
                <option>خانه و آشپزخانه</option>
                <option>وسایل نقلیه</option>
                <option>ورزشی</option>
                <option>پوشاک</option>
                <option>سایر</option>
            </select>

            <label>توضیحات</label>
            <textarea id="newDescription" required maxlength="1000"
                placeholder="توضیحات آگهی..."
                style="width:100%;padding:12px;
                margin:8px 0 15px;min-height:90px;"></textarea>

            <label>تصویر آگهی</label>
            <input id="newImage" type="file" accept="image/*"
                style="width:100%;margin:12px 0;">

            <div style="display:flex;gap:10px;margin-top:18px;">
                <button type="submit"
                    style="flex:1;padding:13px;background:#b7f34a;
                    border:0;border-radius:10px;font-weight:bold;">
                    ثبت آگهی
                </button>

                <button type="button" id="cancelAdd"
                    style="padding:13px;border:0;
                    border-radius:10px;background:#eee;">
                    انصراف
                </button>
            </div>
        </form>
    `;

    document.body.appendChild(modal);

    $("#cancelAdd").onclick = () => modal.remove();

    modal.addEventListener("click", event => {
        if (event.target === modal) modal.remove();
    });

    $("#addListingForm").addEventListener("submit", async event => {
        event.preventDefault();

        const title = $("#newTitle").value.trim();
        const price = Number($("#newPrice").value);
        const city = $("#newCity").value;
        const category = $("#newCategory").value;
        const description = $("#newDescription").value.trim();
        const file = $("#newImage").files[0];

        if (!title || !price || price < 0 ||
            !city || !category || !description) {
            notify("لطفاً اطلاعات را کامل وارد کن.");
            return;
        }

        let image = "";

        if (file) {
            if (!file.type.startsWith("image/")) {
                notify("فایل انتخاب‌شده تصویر نیست.");
                return;
            }

            if (file.size > 2 * 1024 * 1024) {
                notify("حجم تصویر باید کمتر از ۲ مگابایت باشد.");
                return;
            }

            image = await readImage(file);
        }

        const newListing = {
            id: Date.now(),
            title,
            price,
            city,
            category,
            description,
            image,
            date: Date.now()
        };

        listings.unshift(newListing);

        try {
            saveData();
        } catch (error) {
            listings.shift();
            notify("فضای ذخیره‌سازی کافی نیست. تصویر کوچک‌تری انتخاب کن.");
            return;
        }

        modal.remove();
        renderListings();
        notify("آگهی با موفقیت ثبت شد.");
    });
}

function readImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;

        reader.readAsDataURL(file);
    });
}

/* ---------- Search and Filters ---------- */

function setupFilters() {
    const searchInput =
        $("#searchInput") || $("#search");

    if (searchInput) {
        searchInput.addEventListener("input", renderListings);
    }

    const cityFilter =
        $("#cityFilter") || $("#city");

    if (cityFilter) {
        cityFilter.addEventListener("change", renderListings);
    }

    const sortFilter =
        $("#sortFilter") || $("#sort");

    if (sortFilter) {
        sortFilter.addEventListener("change", renderListings);
    }

    $$("[data-category]").forEach(button => {
        button.addEventListener("click", () => {
            activeCategory = button.dataset.category;

            $$("[data-category]").forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");
            renderListings();
        });
    });
}

/* ---------- Counters ---------- */

function updateCounters() {
    const total = listings.length;
    const favoriteCount = favorites.length;

    const totalElement =
        $("#totalListings") || $("#adsCount");

    const favoriteElement =
        $("#favoriteCount");

    if (totalElement) {
        totalElement.textContent =
            total.toLocaleString("fa-IR");
    }

    if (favoriteElement) {
        favoriteElement.textContent =
            favoriteCount.toLocaleString("fa-IR");
    }
}

/* ---------- Event Delegation ---------- */

document.addEventListener("click", event => {
    const favoriteButton =
        event.target.closest("[data-favorite]");

    if (favoriteButton) {
        toggleFavorite(favoriteButton.dataset.favorite);
        return;
    }

    const detailsButton =
        event.target.closest("[data-details]");

    if (detailsButton) {
        showDetails(detailsButton.dataset.details);
        return;
    }

    const addButton =
        event.target.closest(
            "#addListingBtn, #addAdBtn, [data-add-listing]"
        );

    if (addButton) {
        openAddListing();
        return;
    }

    const favoritesButton =
        event.target.closest(
            "#favoritesBtn, [data-show-favorites]"
        );

    if (favoritesButton) {
        showFavoritesOnly = !showFavoritesOnly;
        favoritesButton.classList.toggle(
            "active",
            showFavoritesOnly
        );
        renderListings();
    }
});

/* ---------- Initialization ---------- */

function initVexora() {
    setupFilters();
    renderListings();
    updateCounters();

    console.log("VEXORA Marketplace initialized.");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initVexora);
} else {
    initVexora();
}
