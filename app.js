const CART_STORAGE_KEY = "interncircle_cart_v1";

const products = [
  { id: 1, name: "Notebook", price: 120, category: "Stationery", imageText: "200 Pages" },
  { id: 2, name: "Pen Pack", price: 80, category: "Stationery", imageText: "Pack of 5" },
  { id: 3, name: "Desk Lamp", price: 450, category: "Desk Gear", imageText: "LED Light" },
  { id: 4, name: "Mouse Pad", price: 150, category: "Desk Gear", imageText: "Non-Slip" },
  { id: 5, name: "Coffee Mug", price: 200, category: "Accessories", imageText: "Ceramic 300ml" },
  { id: 6, name: "Water Bottle", price: 250, category: "Accessories", imageText: "Steel 750ml" },
  { id: 7, name: "Sticky Notes", price: 60, category: "Stationery", imageText: "4 Colors" },
  { id: 8, name: "USB Cable", price: 199, category: "Accessories", imageText: "Fast Charge" }
];

let cart = loadCart();
let activeCategory = "All";

const productGridEl = document.getElementById("product-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const headerCartCountEl = document.getElementById("header-cart-count");
const cartItemCountEl = document.getElementById("cart-item-count");
const emptyCartEl = document.getElementById("empty-cart");
const cartContentEl = document.getElementById("cart-content");
const cartBodyEl = document.getElementById("cart-body");
const subtotalAmountEl = document.getElementById("subtotal-amount");
const deliveryAmountEl = document.getElementById("delivery-amount");
const grandTotalAmountEl = document.getElementById("grand-total-amount");
const openCheckoutBtn = document.getElementById("open-checkout-btn");
const clearCartBtn = document.getElementById("clear-cart-btn");

const checkoutModal = document.getElementById("checkout-modal");
const closeModalBtn = document.getElementById("close-modal-btn");
const cancelModalBtn = document.getElementById("cancel-modal-btn");
const confirmDemoBtn = document.getElementById("confirm-demo-btn");
const modalItemsListEl = document.getElementById("modal-items-list");
const modalTotalsEl = document.getElementById("modal-totals");

function formatINR(amount) {
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR"
  });
}

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    return {};
  }
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function addToCart(productId) {
  cart[productId] = (cart[productId] || 0) + 1;
  saveCart();
  renderCart();
}

function changeQuantity(productId, delta) {
  if (!cart[productId]) return;
  cart[productId] += delta;
  if (cart[productId] <= 0) {
    delete cart[productId];
  }
  saveCart();
  renderCart();
}

function removeItem(productId) {
  delete cart[productId];
  saveCart();
  renderCart();
}

function calculateTotals() {
  const entries = Object.entries(cart);

  const totalItems = entries.reduce((count, [, qty]) => count + qty, 0);

  const subtotal = entries.reduce((sum, [id, qty]) => {
    const product = products.find((item) => item.id === Number(id));
    return product ? sum + product.price * qty : sum;
  }, 0);

  const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

  return {
    totalItems,
    subtotal,
    delivery,
    grandTotal: subtotal + delivery
  };
}

function renderCatalogue() {
  productGridEl.innerHTML = "";

  const visibleProducts =
    activeCategory === "All"
      ? products
      : products.filter((item) => item.category === activeCategory);

  visibleProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const visual = document.createElement("div");
    visual.className = "product-visual";
    visual.textContent = product.imageText;

    const body = document.createElement("div");
    body.className = "product-body";

    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = product.category;

    const title = document.createElement("h3");
    title.className = "product-title";
    title.textContent = product.name;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = formatINR(product.price);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn-primary";
    addBtn.textContent = "Add to Cart";
    addBtn.dataset.id = product.id;

    body.append(category, title, price, addBtn);
    card.append(visual, body);
    productGridEl.appendChild(card);
  });
}

function renderCart() {
  const { totalItems, subtotal, delivery, grandTotal } = calculateTotals();

  headerCartCountEl.textContent = totalItems;
  cartItemCountEl.textContent = `${totalItems} ${totalItems === 1 ? "item" : "items"}`;

  if (totalItems === 0) {
    emptyCartEl.classList.remove("hidden");
    cartContentEl.classList.add("hidden");
    return;
  }

  emptyCartEl.classList.add("hidden");
  cartContentEl.classList.remove("hidden");
  cartBodyEl.innerHTML = "";

  Object.entries(cart).forEach(([idStr, qty]) => {
    const product = products.find((item) => item.id === Number(idStr));
    if (!product) return;

    const tr = document.createElement("tr");
    tr.dataset.id = product.id;

    const nameTd = document.createElement("td");
    const nameStrong = document.createElement("strong");
    nameStrong.textContent = product.name;
    const unitSmall = document.createElement("div");
    unitSmall.className = "muted-text";
    unitSmall.textContent = `${formatINR(product.price)} each`;
    nameTd.append(nameStrong, unitSmall);

    const qtyTd = document.createElement("td");
    const controls = document.createElement("div");
    controls.className = "qty-controls";

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "qty-btn";
    decBtn.textContent = "−";
    decBtn.dataset.action = "decrease";
    decBtn.setAttribute("aria-label", `Decrease quantity of ${product.name}`);

    const qtySpan = document.createElement("span");
    qtySpan.textContent = qty;

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "qty-btn";
    incBtn.textContent = "+";
    incBtn.dataset.action = "increase";
    incBtn.setAttribute("aria-label", `Increase quantity of ${product.name}`);

    controls.append(decBtn, qtySpan, incBtn);
    qtyTd.appendChild(controls);

    const lineTotalTd = document.createElement("td");
    lineTotalTd.textContent = formatINR(product.price * qty);

    const removeTd = document.createElement("td");
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "remove-btn";
    delBtn.textContent = "Remove";
    delBtn.dataset.action = "remove";
    removeTd.appendChild(delBtn);

    tr.append(nameTd, qtyTd, lineTotalTd, removeTd);
    cartBodyEl.appendChild(tr);
  });

  subtotalAmountEl.textContent = formatINR(subtotal);
  deliveryAmountEl.textContent = delivery === 0 ? "FREE" : formatINR(delivery);
  grandTotalAmountEl.textContent = formatINR(grandTotal);
}

function openCheckoutModal() {
  const { subtotal, delivery, grandTotal } = calculateTotals();
  modalItemsListEl.innerHTML = "";

  Object.entries(cart).forEach(([idStr, qty]) => {
    const product = products.find((item) => item.id === Number(idStr));
    if (!product) return;

    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `${product.name} × ${qty}`;
    const linePrice = document.createElement("strong");
    linePrice.textContent = formatINR(product.price * qty);

    li.append(label, linePrice);
    modalItemsListEl.appendChild(li);
  });

  modalTotalsEl.innerHTML = "";
  const rows = [
    ["Subtotal", formatINR(subtotal)],
    ["Delivery Fee", delivery === 0 ? "FREE" : formatINR(delivery)],
    ["Order Total (Demo)", formatINR(grandTotal)]
  ];

  rows.forEach(([label, val], idx) => {
    const div = document.createElement("div");
    div.className = idx === 2 ? "total-row grand-total" : "total-row";
    const s1 = document.createElement("span");
    s1.textContent = label;
    const s2 = document.createElement("span");
    s2.textContent = val;
    div.append(s1, s2);
    modalTotalsEl.appendChild(div);
  });

  checkoutModal.showModal();
}

productGridEl.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-id]");
  if (!btn) return;
  addToCart(Number(btn.dataset.id));
});

cartBodyEl.addEventListener("click", (event) => {
  const actionBtn = event.target.closest("button[data-action]");
  if (!actionBtn) return;

  const row = actionBtn.closest("tr");
  const productId = Number(row.dataset.id);
  const action = actionBtn.dataset.action;

  if (action === "increase") changeQuantity(productId, 1);
  if (action === "decrease") changeQuantity(productId, -1);
  if (action === "remove") removeItem(productId);
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    renderCatalogue();
  });
});

clearCartBtn.addEventListener("click", () => {
  cart = {};
  saveCart();
  renderCart();
});

openCheckoutBtn.addEventListener("click", openCheckoutModal);
closeModalBtn.addEventListener("click", () => checkoutModal.close());
cancelModalBtn.addEventListener("click", () => checkoutModal.close());

confirmDemoBtn.addEventListener("click", () => {
  cart = {};
  saveCart();
  renderCart();
  checkoutModal.close();
});

renderCatalogue();
renderCart();