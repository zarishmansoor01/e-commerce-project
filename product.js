// ==============================
// 🌸 VARIABLES
// ==============================
const userId = 1;
let cartData = [];
let currentProduct = null;
let allProducts = [];

const productList = document.getElementById("product-list");
const pdpOverlay = document.getElementById("pdpOverlay");
const pdpImg = document.getElementById("pdpImg");
const pdpTitle = document.getElementById("pdpTitle");
const pdpCategory = document.getElementById("pdpCategory");
const pdpPrice = document.getElementById("pdpPrice");
const pdpDesc = document.getElementById("pdpDesc");
const addToCartBtn = document.getElementById("addToCart");
const cart = document.getElementById("cart");
const cartItems = document.getElementById("cartItems");
const closePDP = document.getElementById("closePDP");
const cartClose = document.getElementById("cart-close");
const logoutBtn = document.getElementById("logoutBtn");
const toast = document.getElementById("toast");

// 🌸 Hamburger Menu
const hamburger = document.getElementById("hamburger");
const navMenu = document.getElementById("navMenu");

hamburger.addEventListener("click", () => {
  hamburger.classList.toggle("active");
  navMenu.classList.toggle("open");
});

// ==============================
// 🌸 PRODUCT FETCHING
// ==============================
async function fetchProducts() {
  try {
    showSkeletons(); 

    await new Promise(resolve => setTimeout(resolve, 1000));

    const res = await fetch("https://fakestoreapi.com/products");
    allProducts = await res.json();

    renderProducts(allProducts, "home"); 
  } catch (err) {
    console.error("fetchProducts error", err);
    productList.innerHTML = `<p style="text-align:center;color:red;">⚠️ Failed to load products.</p>`;
  }
}
// ==============================
// 💀 SKELETON LOADER
// ==============================
function showSkeletons() {
  productList.innerHTML = "";
  for (let i = 0; i < 8; i++) {
    const skeleton = document.createElement("div");
    skeleton.className = "product-card skeleton";
    skeleton.innerHTML = `
      <div class="skeleton-img"></div>
      <div class="skeleton-line short"></div>
      <div class="skeleton-line"></div>
      <div class="skeleton-line"></div>
    `;
    productList.appendChild(skeleton);
  }
}

// ==============================
// 🌸 RENDER PRODUCTS
// ==============================
function renderProducts(products, category) {
  productList.innerHTML = "";

  let filtered = [];
  if (category === "home") filtered = products.slice(0, 8);
  else if (category === "jewellery") filtered = products.filter(p => p.category === "jewelery");
  else if (category === "gadgets") filtered = products.filter(p => p.category.includes("electronics"));
  else filtered = products.filter(p => p.category === category);

  filtered.forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${p.image}" alt="${p.title}">
      <h3>${p.title}</h3>
      <p><b>$${p.price}</b></p>
      <p style="color:#666">${p.category}</p>
    `;
    card.onclick = () => showPDP(p);
    productList.appendChild(card);
  });

  productList.style.display = "grid";
  document.getElementById("contact-section").style.display = "none";
}

// ==============================
// 🌸 PRODUCT DETAIL POPUP (PDP)
// ==============================
function showPDP(p) {
  currentProduct = p;
  pdpImg.src = p.image;
  pdpTitle.textContent = p.title;
  pdpCategory.textContent = p.category;
  pdpPrice.textContent = "$" + p.price;
  pdpDesc.textContent = p.description;
  pdpOverlay.classList.add("open");
}
closePDP.onclick = () => pdpOverlay.classList.remove("open");

// ==============================
// 🛒 CART LOGIC
// ==============================
const cartBtn = document.getElementById("cartBtn");
if (cartBtn) {
  cartBtn.onclick = () => cart.classList.toggle("open");
}

addToCartBtn.onclick = async () => {
  if (!currentProduct) return;

  const existing = cartData.find(i => i.id === currentProduct.id);
  if (existing) existing.qty++;
  else cartData.push({ ...currentProduct, qty: 1 });

  updateCart();

  cart.classList.add("open");
  pdpOverlay.classList.remove("open");
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
};

// ==============================
// 🧾 UPDATE CART UI
// ==============================
function updateCart() {
  cartItems.innerHTML = "";
  let total = 0;

  cartData.forEach(item => {
    total += item.price * item.qty;
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <img src="${item.image}" alt="${item.title}">
      <div style="flex:1">
        <h4 style="margin:0 0 6px">${item.title}</h4>
        <p style="margin:0 0 6px">$${item.price}</p>
        <div>
          <button onclick="changeQty(${item.id}, -1)">-</button>
          <span style="margin:0 8px">${item.qty}</span>
          <button onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `;
    cartItems.appendChild(div);
  });

  document.getElementById("cart-summary").innerHTML =
    `<p><b>Total:</b> $${total.toFixed(2)}</p>`;

  document.getElementById("cartBtn").innerHTML =
    `<i class="fas fa-shopping-cart"></i> Cart (${cartData.reduce((a, c) => a + c.qty, 0)})`;
}

// ==============================
// ♻️ CHANGE QUANTITY
// ==============================
window.changeQty = (id, delta) => {
  const item = cartData.find(p => p.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cartData = cartData.filter(p => p.id !== id);
  updateCart();
};

// ==============================
// ❌ CLOSE CART
// ==============================
cartClose.onclick = () => cart.classList.remove("open");

// ==============================
// 🌸 NAVIGATION LINKS
// ==============================
document.querySelectorAll(".nav-menu a").forEach(link => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const category = e.target.dataset.category;
    if (category && allProducts.length > 0) {
      document.getElementById("contact-section").style.display = "none";
      renderProducts(allProducts, category);
    }
    navMenu.classList.remove("open");
    hamburger.classList.remove("active");
  });
});

// ==============================
// 📞 CONTACT SECTION
// ==============================
const contactLink = document.getElementById("contactLink");
const contactSection = document.getElementById("contact-section");

if (contactLink && contactSection) {
  contactLink.addEventListener("click", (e) => {
    e.preventDefault();
    productList.style.display = "none";
    contactSection.style.display = "block";
    navMenu.classList.remove("open");
    hamburger.classList.remove("active");
  });

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      alert("✅ Thank you! Your message has been sent successfully.");
      e.target.reset();
    });
  }
}

// ==============================
// 🚀 INIT
// ==============================
fetchProducts();
updateCart();
