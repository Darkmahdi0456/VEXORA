const dialog = document.getElementById("adDialog");
const grid = document.getElementById("listingGrid");
const searchInput = document.getElementById("searchInput");
const emptyState = document.getElementById("emptyState");
const resultCount = document.getElementById("resultCount");

function openDialog(){ dialog.showModal(); }
document.getElementById("openForm").addEventListener("click", openDialog);
document.getElementById("openFormBottom").addEventListener("click", openDialog);
document.getElementById("closeForm").addEventListener("click", () => dialog.close());

function updateResults(){
  const query = searchInput.value.trim().toLowerCase();
  const selected = document.querySelector(".category.active")?.dataset.category || "همه";
  let visible = 0;
  [...grid.querySelectorAll(".listing")].forEach(card => {
    const matchesText = (card.dataset.title + " " + card.textContent).toLowerCase().includes(query);
    const matchesCategory = selected === "همه" || card.dataset.category === selected;
    card.classList.toggle("hidden", !(matchesText && matchesCategory));
    if(matchesText && matchesCategory) visible++;
  });
  emptyState.classList.toggle("hidden", visible !== 0);
  resultCount.textContent = visible + " آگهی";
}
document.getElementById("searchButton").addEventListener("click", updateResults);
searchInput.addEventListener("input", updateResults);
document.querySelectorAll(".category").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".category.active")?.classList.remove("active");
    button.classList.add("active");
    updateResults();
  });
});

document.getElementById("adForm").addEventListener("submit", event => {
  event.preventDefault();
  const title = document.getElementById("adTitle").value.trim();
  const category = document.getElementById("adCategory").value;
  const priceRaw = document.getElementById("adPrice").value.replace(/[^\d]/g, "");
  const description = document.getElementById("adDescription").value.trim();
  if(!title || !priceRaw) return;
  const price = Number(priceRaw).toLocaleString("fa-IR") + " تومان";
  const card = document.createElement("article");
  card.className = "listing";
  card.dataset.category = category;
  card.dataset.title = title;
  const image = document.createElement("div");
  image.className = "listing-image";
  image.textContent = "✦";
  const body = document.createElement("div");
  body.className = "listing-body";
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = category;
  const heading = document.createElement("h3");
  heading.textContent = title;
  const desc = document.createElement("p");
  desc.textContent = description || "بدون توضیحات";
  const priceEl = document.createElement("strong");
  priceEl.textContent = price;
  body.append(tag, heading, desc, priceEl);
  card.append(image, body);
  grid.prepend(card);
  dialog.close();
  event.target.reset();
  searchInput.value = "";
  document.querySelector('.category[data-category="همه"]').click();
  updateResults();
  alert("آگهی آزمایشی اضافه شد. برای ذخیره دائمی و نمایش برای دیگران، سایت به بک‌اند نیاز دارد.");
});
updateResults();
