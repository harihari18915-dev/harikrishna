const products = [
  { id: "linen-shirt", name: "The everyday linen shirt", category: "women", label: "Women", price: 78, tag: "Bestseller", image: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=800&q=80" },
  { id: "relaxed-trouser", name: "Relaxed cotton trouser", category: "men", label: "Men", price: 92, tag: "Just in", image: "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=800&q=80" },
  { id: "everyday-tote", name: "The everyday tote", category: "accessories", label: "Accessories", price: 64, tag: "", image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80" },
  { id: "soft-knit", name: "Soft knit cardigan", category: "women", label: "Women", price: 118, tag: "Made to last", image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80" },
  { id: "weekend-shirt", name: "The weekend shirt", category: "men", label: "Men", price: 86, tag: "", image: "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=800&q=80" },
  { id: "leather-crossbody", name: "Little leather crossbody", category: "accessories", label: "Accessories", price: 135, tag: "Small batch", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80" },
  { id: "easy-dress", name: "An easy kind of dress", category: "women", label: "Women", price: 124, tag: "Just in", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80" },
  { id: "everyday-cap", name: "Sunday cotton cap", category: "men", label: "Men", price: 38, tag: "", image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80" }
];

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const productGrid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#product-search");
const sortSelect = document.querySelector("#sort-select");
const filterButtons = [...document.querySelectorAll(".filter-button")];
const cartOverlay = document.querySelector("#cart-overlay");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartFooter = document.querySelector("#cart-footer");
const toast = document.querySelector("#toast");
let selectedCategory = "all";
let cart = [];
let toastTimeout;

function renderProducts() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  let visibleProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    const matchesSearch = `${product.name} ${product.label} ${product.tag}`.toLocaleLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  if (sortSelect.value === "price-asc") visibleProducts.sort((a, b) => a.price - b.price);
  if (sortSelect.value === "price-desc") visibleProducts.sort((a, b) => b.price - a.price);

  document.querySelector("#results-message").textContent = query || selectedCategory !== "all"
    ? `${visibleProducts.length} ${visibleProducts.length === 1 ? "piece" : "pieces"} to discover`
    : "";

  if (visibleProducts.length === 0) {
    productGrid.innerHTML = '<p class="empty-results">Nothing here just yet. Try another search.</p>';
    return;
  }

  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        <button class="quick-add" type="button" data-add="${product.id}" aria-label="Add ${product.name} to bag">+</button>
      </div>
      <div class="product-info">
        <div><div class="product-name">${product.name}</div><div class="product-category">${product.label}</div></div>
        <span class="product-price">${money.format(product.price)}</span>
      </div>
    </article>
  `).join("");
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2200);
}

function addToCart(productId) {
  const item = cart.find((entry) => entry.id === productId);
  if (item) item.quantity += 1;
  else cart.push({ id: productId, quantity: 1 });
  renderCart();
  const product = products.find((entry) => entry.id === productId);
  showToast(`${product.name} added to your bag`);
}

function updateQuantity(productId, change) {
  cart = cart
    .map((item) => item.id === productId ? { ...item, quantity: item.quantity + change } : item)
    .filter((item) => item.quantity > 0);
  renderCart();
}

function renderCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  document.querySelectorAll(".cart-count").forEach((count) => { count.textContent = itemCount; });
  cartEmpty.hidden = itemCount > 0;
  cartFooter.hidden = itemCount === 0;
  cartItems.innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return `
      <article class="cart-item">
        <img src="${product.image}" alt="">
        <div class="cart-item-details">
          <span class="cart-item-name">${product.name}</span>
          <span class="cart-item-category">${product.label}</span>
          <div class="quantity-control" aria-label="Quantity for ${product.name}">
            <button type="button" data-quantity="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity="${product.id}" data-change="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="cart-item-price">
          <span>${money.format(product.price * item.quantity)}</span>
          <button class="remove-item" type="button" data-remove="${product.id}">Remove</button>
        </div>
      </article>
    `;
  }).join("");
  const total = cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);
  document.querySelector("#cart-total").textContent = money.format(total);
}

function setCategory(category) {
  selectedCategory = category;
  filterButtons.forEach((button) => {
    const active = button.dataset.category === category;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderProducts();
}

filterButtons.forEach((button) => {
  button.setAttribute("aria-pressed", String(button.classList.contains("active")));
  button.addEventListener("click", () => setCategory(button.dataset.category));
});

document.querySelectorAll("[data-nav-category], [data-category-link]").forEach((link) => {
  link.addEventListener("click", () => setCategory(link.dataset.navCategory || link.dataset.categoryLink));
});
searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});

cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) updateQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.change));
  if (removeButton) {
    cart = cart.filter((item) => item.id !== removeButton.dataset.remove);
    renderCart();
  }
});

function openCart() {
  cartOverlay.hidden = false;
  document.body.style.overflow = "hidden";
  document.querySelector(".close-cart").focus();
}

function closeCart() {
  cartOverlay.hidden = true;
  document.body.style.overflow = "";
  document.querySelector(".cart-trigger").focus();
}

document.querySelector(".cart-trigger").addEventListener("click", openCart);
document.querySelector(".close-cart").addEventListener("click", closeCart);
document.querySelector(".overlay-backdrop").addEventListener("click", closeCart);
document.querySelector("#continue-shopping").addEventListener("click", closeCart);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !cartOverlay.hidden) closeCart();
});
document.querySelector(".search-toggle").addEventListener("click", () => {
  document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
  searchInput.focus({ preventScroll: true });
});
document.querySelector(".checkout-button").addEventListener("click", () => {
  showToast("Checkout is coming soon — your bag is saved here.");
});

renderProducts();
renderCart();
