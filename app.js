"use strict";

/* ============================================================
   LANCHONETE DO FEDERIC — lógica do cardápio, sacola e reservas
   Edite o CONFIG abaixo para trocar WhatsApp, taxa de entrega etc.
   ============================================================ */

const CONFIG = {
  whatsapp: "5511999999999", // formato: DDI + DDD + número (só dígitos)
  deliveryFee: 7.9,
  freeAbove: 60,
  couponCode: "CIDADE10",
  couponPercent: 10,
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const money = (value) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const normalize = (text) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

/* ============================ DADOS ============================ */

const CATEGORIES = [
  { id: "todos", label: "Tudo", emoji: "✳" },
  { id: "burgers", label: "Burgers", emoji: "🍔" },
  { id: "sanduiches", label: "Sanduíches", emoji: "🥪" },
  { id: "bowls", label: "Saladas & Bowls", emoji: "🥗" },
  { id: "porcoes", label: "Porções", emoji: "🍟" },
  { id: "combos", label: "Combos", emoji: "🍱" },
  { id: "doces", label: "Doces", emoji: "🍰" },
  { id: "bebidas", label: "Bebidas", emoji: "🥤" },
  { id: "cafe", label: "Café da manhã", emoji: "☕" },
];

const PRODUCTS = [
  // Burgers
  { id: "amarelinho", name: "Amarelinho", desc: "Burger 160g, queijo Palmyra, ovo frito, maionese da casa e tomate caqui.", price: 32.9, cat: "burgers", tag: "Clássico" },
  { id: "bombom-barbecue", name: "Bombom Barbecue", desc: "Burger 160g, cheddar, bacon crocante, picles, onion rings e barbecue defumado.", price: 36.9, cat: "burgers", tag: "Mais pedido" },
  { id: "x-salada", name: "X-Salada do Federic", desc: "Burger 140g, queijo prato, alface americana, tomate e maionese da casa.", price: 28.9, cat: "burgers" },
  { id: "duplo-capricho", name: "Duplo Capricho", desc: "Dois burgers de 160g, dobro de queijo, bacon e molho especial da casa.", price: 44.9, cat: "burgers" },
  { id: "veggie-do-bairro", name: "Veggie do Bairro", desc: "Burger de grão-de-bico, queijo vegano, rúcula, tomate e maionese de castanha.", price: 34.9, cat: "burgers", tag: "Vegetariano" },
  { id: "picante-paulista", name: "Picante Paulista", desc: "Burger 160g, queijo pepper jack, jalapeño, cebola roxa e maionese de pimenta.", price: 37.9, cat: "burgers", tag: "Picante" },

  // Sanduíches
  { id: "bauru", name: "Bauru no Pão Francês", desc: "Rosbife fatiado, queijo derretido, tomate e picles no pão francês quentinho.", price: 24.9, cat: "sanduiches" },
  { id: "frango-crocante", name: "Frango Crocante", desc: "Filé de frango empanado, queijo, alface, tomate e molho honey mustard.", price: 29.9, cat: "sanduiches", tag: "Crocante" },
  { id: "misto-casa", name: "Misto da Casa", desc: "Queijo e presunto no pão de forma na chapa, do jeito que você cresceu comendo.", price: 16.9, cat: "sanduiches" },

  // Saladas e bowls
  { id: "bowl-capricho", name: "Bowl Capricho", desc: "Mix de folhas, homus, tomate caqui, cenoura, pepino, ovo cozido e sementes.", price: 33.9, cat: "bowls", tag: "Leve" },
  { id: "caesar-cidade", name: "Caesar do Federic", desc: "Alface romana, frango grelhado, parmesão, croutons e molho caesar.", price: 31.9, cat: "bowls" },
  { id: "salada-verao", name: "Salada de Verão", desc: "Folhas, manga, tomate, cebola roxa, castanhas e vinagrete de limão.", price: 27.9, cat: "bowls" },

  // Porções
  { id: "fritas-casa", name: "Fritas da Casa", desc: "Batata rústica crocante com sal de ervas e maionese da casa.", price: 22.9, cat: "porcoes", tag: "Pra dividir" },
  { id: "fritas-cheddar", name: "Fritas com Cheddar e Bacon", desc: "Nossa fritas cobertas com cheddar cremoso e bacon crocante.", price: 29.9, cat: "porcoes", tag: "Favorito" },
  { id: "onion-rings", name: "Onion Rings", desc: "Anéis de cebola empanados e crocantes, servidos com molho barbecue.", price: 24.9, cat: "porcoes" },
  { id: "nuggets", name: "Nuggets Caseiros", desc: "Nuggets de frango feitos na casa, com molho honey mustard.", price: 26.9, cat: "porcoes" },

  // Combos
  { id: "combo-capricho", name: "Combo Capricho", desc: "Amarelinho + fritas da casa + refrigerante lata.", price: 49.9, cat: "combos", tag: "Economize" },
  { id: "combo-duplo", name: "Combo Duplo", desc: "Bombom Barbecue + X-Salada + fritas grande + duas bebidas.", price: 89.9, cat: "combos", tag: "Pra dois" },
  { id: "combo-familia", name: "Combo Família", desc: "4 Amarelinhos, 2 fritas grandes e 4 refrigerantes.", price: 149.9, cat: "combos", tag: "Pra dividir" },

  // Doces
  { id: "brownie", name: "Brownie com Sorvete", desc: "Brownie quentinho de chocolate 70%, sorvete de creme e calda de caramelo.", price: 21.9, cat: "doces", tag: "Favorito" },
  { id: "pudim", name: "Pudim da Vovó", desc: "Pudim de leite condensado cremoso com calda de caramelo.", price: 14.9, cat: "doces" },
  { id: "torta-limao", name: "Torta de Limão", desc: "Base crocante, creme de limão e merengue maçaricado.", price: 16.9, cat: "doces" },

  // Bebidas
  { id: "milkshake-chocolate", name: "Milkshake de Chocolate", desc: "500 ml de sorvete batido com chocolate belga e chantilly.", price: 24.9, cat: "bebidas", tag: "Favorito" },
  { id: "milkshake-morango", name: "Milkshake de Morango", desc: "500 ml de sorvete batido com morangos frescos e chantilly.", price: 24.9, cat: "bebidas" },
  { id: "refrigerante", name: "Refrigerante Lata", desc: "Coca-Cola, Guaraná, Sprite ou Fanta Laranja (350 ml).", price: 7.9, cat: "bebidas" },
  { id: "suco-natural", name: "Suco Natural", desc: "Laranja, limão ou abacaxi, feito na hora (400 ml).", price: 12.9, cat: "bebidas" },
  { id: "agua", name: "Água Mineral", desc: "Com ou sem gás (500 ml).", price: 4.9, cat: "bebidas" },
  { id: "cafe-coado", name: "Café Coado", desc: "Café fresco da casa, passado no coador de pano.", price: 6.9, cat: "bebidas" },
  { id: "cerveja", name: "Cerveja Long Neck", desc: "Puro malte gelada (330 ml). Consumo para maiores de 18 anos.", price: 12.9, cat: "bebidas" },

  // Café da manhã
  { id: "pao-na-chapa", name: "Pão na Chapa com Café", desc: "Pão francês na manteiga, café coado e um sorriso de bom dia.", price: 12.9, cat: "cafe", tag: "Até 11h" },
  { id: "croissant", name: "Croissant de Queijo", desc: "Croissant amanteigado com queijo derretido, feito na casa.", price: 15.9, cat: "cafe" },
  { id: "tapioca", name: "Tapioca de Queijo", desc: "Tapioca crocante recheada com queijo e orégano.", price: 14.9, cat: "cafe" },
  { id: "ovo-mexido", name: "Ovo Mexido no Pão", desc: "Ovos mexidos cremosos no pão de forma tostado.", price: 18.9, cat: "cafe" },
];

const EMOJI_BY_CAT = Object.fromEntries(CATEGORIES.map((category) => [category.id, category.emoji]));
const catEmoji = (category) => EMOJI_BY_CAT[category] || "✳";

const STORAGE_KEY = "lc_cart_v1";

/* ============================ ESTADO ============================ */

let activeCategory = "todos";
let searchTerm = "";
let cart = loadCart();
let couponApplied = false;
let fulfillment = "delivery";
let lastFocused = null;

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const clean = {};
    if (parsed && typeof parsed === "object") {
      Object.entries(parsed).forEach(([id, quantity]) => {
        if (PRODUCTS.some((product) => product.id === id) && Number.isInteger(quantity) && quantity > 0) {
          clean[id] = Math.min(quantity, 99);
        }
      });
    }
    return clean;
  } catch {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    /* modo privado / storage indisponível */
  }
}

const cartCount = () => Object.values(cart).reduce((total, quantity) => total + quantity, 0);

/* ============================ ELEMENTOS ============================ */

const menuFilters = $("#menuFilters");
const menuGrid = $("#menuGrid");
const menuCount = $("#menuCount");
const menuSearch = $("#menuSearch");

const cartDrawer = $("#cartDrawer");
const cartOverlay = $("#cartOverlay");
const cartItems = $("#cartItems");
const cartEmpty = $("#cartEmpty");
const cartContent = $("#cartContent");
const cartFooter = $("#cartFooter");
const closeCartBtn = $("#closeCart");
const cartShopBtn = $("#cartShopBtn");
const checkoutBtn = $("#checkoutBtn");

const customerName = $("#customerName");
const customerPhone = $("#customerPhone");
const customerAddress = $("#customerAddress");
const customerDistrict = $("#customerDistrict");
const pickupFields = $("#pickupFields");
const deliveryFields = $("#deliveryFields");
const pickupUnit = $("#pickupUnit");
const paymentMethod = $("#paymentMethod");
const orderNote = $("#orderNote");

const couponInput = $("#couponInput");
const couponBtn = $("#couponBtn");
const discountRow = $("#discountRow");
const deliveryRow = $("#deliveryRow");
const freeShipBox = $("#freeShipBox");
const freeShipText = $("#freeShipText");
const freeShipBar = $("#freeShipBar");

const mobileMenu = $("#mobileMenu");
const mobileMenuBtn = $("#mobileMenuBtn");
const header = $("#siteHeader");
const backToTop = $("#backToTop");
const toastContainer = $("#toastContainer");

/* ============================ NOTIFICAÇÕES ============================ */

function toast(message, type = "success") {
  if (!toastContainer) return;

  while (toastContainer.children.length >= 3) {
    toastContainer.firstElementChild.remove();
  }

  const element = document.createElement("div");
  element.className = "pointer-events-auto flex animate-pop-in items-start gap-3 rounded-2xl border border-ink/10 bg-white px-4 py-3 shadow-pop";

  const icon = document.createElement("span");
  icon.className = `mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-black text-white ${type === "error" ? "bg-cherry" : "bg-leaf"}`;
  icon.textContent = type === "error" ? "!" : "✓";

  const text = document.createElement("p");
  text.className = "text-sm font-semibold leading-5 text-ink";
  text.textContent = message;

  element.append(icon, text);
  toastContainer.appendChild(element);

  window.setTimeout(() => {
    element.style.transition = "opacity .25s ease, transform .25s ease";
    element.style.opacity = "0";
    element.style.transform = "translateY(8px)";
    window.setTimeout(() => element.remove(), 260);
  }, 3200);
}

/* ============================ CARDÁPIO ============================ */

function renderFilters() {
  if (!menuFilters) return;
  menuFilters.innerHTML = CATEGORIES.map((category) => `
    <button type="button" role="tab" data-cat="${category.id}" aria-selected="${category.id === activeCategory}" class="menu-filter ${category.id === activeCategory ? "is-active" : ""}">
      <span class="mr-1.5" aria-hidden="true">${category.emoji}</span>${category.label}
    </button>
  `).join("");
}

function renderMenu() {
  if (!menuGrid) return;

  const term = normalize(searchTerm);
  const items = PRODUCTS.filter((product) => {
    const inCategory = activeCategory === "todos" || product.cat === activeCategory;
    const matchesSearch = !term || normalize(`${product.name} ${product.desc}`).includes(term);
    return inCategory && matchesSearch;
  });

  if (menuCount) {
    menuCount.textContent = `${items.length} ${items.length === 1 ? "item encontrado" : "itens encontrados"}`;
  }

  if (!items.length) {
    menuGrid.innerHTML = `
      <div class="md:col-span-2 py-12 text-center">
        <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-butter/70 text-2xl">🔎</span>
        <h3 class="mt-4 font-display text-lg uppercase">Nada por aqui</h3>
        <p class="mt-1 text-sm text-ink/70">Não encontramos esse item. Tente outra palavra ou veja o cardápio completo.</p>
        <button type="button" data-reset-menu class="mt-4 rounded-full bg-ink px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest text-cream transition hover:bg-cherry">Limpar busca</button>
      </div>
    `;
    return;
  }

  menuGrid.innerHTML = items.map((product) => `
    <article class="menu-row flex gap-4 py-5">
      <div class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-ink/5 bg-butter/60 text-2xl" aria-hidden="true">${catEmoji(product.cat)}</div>
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <h3 class="font-bold leading-tight">${product.name}</h3>
          ${product.tag ? `<span class="rounded-full bg-teal/25 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#35565b]">${product.tag}</span>` : ""}
        </div>
        <p class="mt-1 text-sm leading-6 text-ink/70">${product.desc}</p>
      </div>
      <div class="flex shrink-0 flex-col items-end justify-between gap-2 pl-1">
        <span class="font-display text-sm sm:text-base">${money(product.price)}</span>
        <button type="button" data-add="${product.id}" class="grid h-9 w-9 place-items-center rounded-full bg-ink text-cream transition hover:bg-cherry" aria-label="Adicionar ${product.name} à sacola">
          <i data-lucide="plus" class="h-4 w-4"></i>
        </button>
      </div>
    </article>
  `).join("");

  refreshIcons();
}

/* ============================ SACOLA ============================ */

function getCartEntries() {
  return Object.entries(cart)
    .filter(([id, quantity]) => quantity > 0 && PRODUCTS.some((product) => product.id === id))
    .map(([id, quantity]) => ({ product: PRODUCTS.find((product) => product.id === id), quantity }));
}

function getTotals() {
  const entries = getCartEntries();
  const subtotal = entries.reduce((total, entry) => total + entry.product.price * entry.quantity, 0);
  const delivery = fulfillment === "delivery" && subtotal > 0
    ? (subtotal >= CONFIG.freeAbove ? 0 : CONFIG.deliveryFee)
    : 0;
  const discount = couponApplied ? subtotal * (CONFIG.couponPercent / 100) : 0;

  return { subtotal, delivery, discount, total: Math.max(0, subtotal + delivery - discount) };
}

function updateCartBadge() {
  const count = cartCount();
  $$(".cart-count").forEach((badge) => {
    badge.textContent = String(count);
    badge.classList.toggle("hidden", count === 0);
    badge.classList.toggle("grid", count > 0);
  });
}

function updateCouponUI() {
  if (!couponInput || !couponBtn) return;
  couponInput.disabled = couponApplied;
  couponInput.value = couponApplied ? CONFIG.couponCode : "";
  couponBtn.textContent = couponApplied ? "Remover" : "Aplicar";
  couponBtn.classList.toggle("bg-cherry", couponApplied);
  couponBtn.classList.toggle("bg-ink", !couponApplied);
}

function resetCoupon() {
  couponApplied = false;
  updateCouponUI();
  discountRow?.classList.add("hidden");
  discountRow?.classList.remove("flex");
}

function updateTotals() {
  if (!cartFooter) return;

  const { subtotal, delivery, discount, total } = getTotals();
  const isDelivery = fulfillment === "delivery";

  $("#cartSubtotal").textContent = money(subtotal);
  $("#cartDelivery").textContent = delivery === 0 ? "Grátis" : money(delivery);
  $("#cartTotal").textContent = money(total);
  $("#cartDiscount").textContent = `- ${money(discount)}`;

  if (deliveryRow) {
    deliveryRow.firstElementChild.textContent = isDelivery ? "Entrega" : "Retirada";
    deliveryRow.querySelector("span:last-child").textContent = delivery === 0 ? "Grátis" : money(delivery);
  }

  if (discountRow) {
    discountRow.classList.toggle("hidden", !couponApplied);
    discountRow.classList.toggle("flex", couponApplied);
  }

  if (freeShipBox) {
    freeShipBox.classList.toggle("hidden", !isDelivery);
    if (isDelivery) {
      const remaining = Math.max(0, CONFIG.freeAbove - subtotal);
      const progress = Math.min(100, (subtotal / CONFIG.freeAbove) * 100);
      if (freeShipText) {
        freeShipText.textContent = remaining === 0
          ? "Frete grátis desbloqueado! 🎉"
          : `Faltam ${money(remaining)} para o frete grátis`;
      }
      if (freeShipBar) freeShipBar.style.width = `${progress}%`;
    }
  }
}

function renderCart() {
  if (!cartItems) return;

  const entries = getCartEntries();
  const count = cartCount();
  const isEmpty = count === 0;

  cartEmpty?.classList.toggle("hidden", !isEmpty);
  cartContent?.classList.toggle("hidden", isEmpty);
  cartFooter?.classList.toggle("hidden", isEmpty);

  if (isEmpty) {
    cartItems.innerHTML = "";
    resetCoupon();
    updateTotals();
    updateCartBadge();
    return;
  }

  cartItems.innerHTML = entries.map(({ product, quantity }) => `
    <li class="flex gap-3 py-4">
      <div class="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-butter/60 text-2xl" aria-hidden="true">${catEmoji(product.cat)}</div>
      <div class="min-w-0 flex-1">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="text-sm font-bold leading-tight">${product.name}</p>
            <p class="mt-0.5 text-[11px] text-ink/65">${money(product.price)} cada</p>
          </div>
          <button type="button" data-cart-action="remove" data-id="${product.id}" class="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink/35 transition hover:bg-cherry/10 hover:text-cherry" aria-label="Remover ${product.name} da sacola">
            <i data-lucide="trash-2" class="h-4 w-4"></i>
          </button>
        </div>
        <div class="mt-2 flex items-center justify-between gap-2">
          <div class="flex items-center gap-1 rounded-full border border-ink/10 bg-white p-1">
            <button type="button" data-cart-action="dec" data-id="${product.id}" class="grid h-6 w-6 place-items-center rounded-full text-base leading-none text-ink/70 transition hover:bg-ink/5" aria-label="Diminuir quantidade de ${product.name}">−</button>
            <span class="w-6 text-center text-xs font-bold">${quantity}</span>
            <button type="button" data-cart-action="inc" data-id="${product.id}" class="grid h-6 w-6 place-items-center rounded-full text-base leading-none text-ink/70 transition hover:bg-ink/5" aria-label="Aumentar quantidade de ${product.name}">+</button>
          </div>
          <span class="font-display text-sm">${money(product.price * quantity)}</span>
        </div>
      </div>
    </li>
  `).join("");

  updateTotals();
  updateCartBadge();
  refreshIcons();
}

function addToCart(id) {
  const product = PRODUCTS.find((item) => item.id === id);
  if (!product) return;
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  toast(`${product.name} adicionado à sacola`);

  const cartButton = $("#cartBtn");
  if (cartButton) {
    cartButton.classList.remove("animate-pop-in");
    void cartButton.offsetWidth;
    cartButton.classList.add("animate-pop-in");
  }
}

function changeQuantity(id, delta) {
  if (!cart[id]) return;
  const next = cart[id] + delta;
  if (next <= 0) {
    delete cart[id];
  } else {
    cart[id] = Math.min(next, 99);
  }
  saveCart();
  renderCart();
}

function removeItem(id) {
  const product = PRODUCTS.find((item) => item.id === id);
  delete cart[id];
  saveCart();
  renderCart();
  if (product) toast(`${product.name} removido da sacola`);
}

/* ============================ SACOLA: ABRIR/FECHAR ============================ */

function openCart() {
  lastFocused = document.activeElement;
  cartOverlay?.classList.remove("closed");
  cartDrawer?.classList.remove("closed");
  if (cartDrawer) {
    cartDrawer.inert = false;
    cartDrawer.setAttribute("aria-hidden", "false");
  }
  document.body.classList.add("no-scroll");
  closeCartBtn?.focus();
}

function closeCart() {
  if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  cartDrawer?.classList.add("closed");
  cartOverlay?.classList.add("closed");
  if (cartDrawer) {
    cartDrawer.inert = true;
    cartDrawer.setAttribute("aria-hidden", "true");
  }
  document.body.classList.remove("no-scroll");
}

function trapFocus(event) {
  const focusable = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', cartDrawer)
    .filter((element) => element.offsetParent !== null);
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ============================ CUPOM ============================ */

function applyCoupon() {
  if (getCartEntries().length === 0) {
    toast("Adicione itens à sacola antes de aplicar o cupom", "error");
    return;
  }

  if (couponApplied) {
    resetCoupon();
    toast("Cupom removido da sacola");
    updateTotals();
    return;
  }

  const code = couponInput.value.trim().toUpperCase();
  if (!code) {
    toast("Digite um cupom para aplicar", "error");
    couponInput.focus();
    return;
  }

  if (code === CONFIG.couponCode) {
    couponApplied = true;
    updateCouponUI();
    updateTotals();
    toast(`Cupom aplicado: ${CONFIG.couponPercent}% de desconto`);
  } else {
    toast("Cupom inválido. Tente CIDADE10", "error");
  }
}

/* ============================ CHECKOUT ============================ */

function buildOrderMessage() {
  const entries = getCartEntries();
  const totals = getTotals();
  const orderId = `LF${Date.now().toString().slice(-5)}`;
  const isDelivery = fulfillment === "delivery";
  const lines = [
    "*NOVO PEDIDO — Lanchonete do Federic*",
    `Pedido: #${orderId}`,
    "",
    `*Cliente:* ${customerName.value.trim()}`,
    `*WhatsApp:* ${customerPhone.value.trim()}`,
    `*Tipo:* ${isDelivery ? "Entrega" : "Retirada"}`,
  ];

  if (isDelivery) {
    lines.push(`*Endereço:* ${customerAddress.value.trim()} — ${customerDistrict.value.trim()}`);
  } else {
    lines.push(`*Retirada em:* ${pickupUnit.value}`);
  }

  lines.push(`*Pagamento:* ${paymentMethod.value}`);
  if (orderNote.value.trim()) lines.push(`*Observação:* ${orderNote.value.trim()}`);
  lines.push("", "*Itens:*");

  entries.forEach(({ product, quantity }) => {
    lines.push(`• ${quantity}x ${product.name} — ${money(product.price * quantity)}`);
  });

  lines.push(
    "",
    `*Subtotal:* ${money(totals.subtotal)}`,
    `*Entrega:* ${isDelivery ? (totals.delivery === 0 ? "Grátis" : money(totals.delivery)) : "Retirada na unidade"}`
  );

  if (totals.discount > 0) lines.push(`*Desconto:* -${money(totals.discount)}`);
  lines.push(`*Total: ${money(totals.total)}*`);
  if (couponApplied) lines.push(`Cupom: ${CONFIG.couponCode}`);

  return lines.join("\n");
}

function checkout() {
  if (!getCartEntries().length) {
    toast("Sua sacola está vazia", "error");
    return;
  }

  if (!customerName.value.trim()) {
    toast("Informe seu nome para o pedido", "error");
    customerName.focus();
    return;
  }

  const phoneDigits = customerPhone.value.replace(/\D/g, "");
  if (phoneDigits.length < 10) {
    toast("Informe um WhatsApp válido com DDD", "error");
    customerPhone.focus();
    return;
  }

  if (fulfillment === "delivery") {
    if (!customerAddress.value.trim()) {
      toast("Informe o endereço de entrega", "error");
      customerAddress.focus();
      return;
    }
    if (!customerDistrict.value.trim()) {
      toast("Informe o bairro da entrega", "error");
      customerDistrict.focus();
      return;
    }
  }

  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(buildOrderMessage())}`;
  window.open(url, "_blank", "noopener,noreferrer");
  toast("Pedido pronto! Abrindo o WhatsApp...");
}

/* ============================ RESERVAS ============================ */

function setupReservation() {
  const form = $("#reserveForm");
  if (!form) return;

  const dateInput = $("#rsvDate");
  if (dateInput) {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    dateInput.min = local.toISOString().slice(0, 10);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      toast("Confira os campos obrigatórios da reserva", "error");
      return;
    }

    const name = $("#rsvName").value.trim();
    const phone = $("#rsvPhone").value.trim();
    const unit = $("#rsvUnit").value;
    const date = $("#rsvDate").value;
    const time = $("#rsvTime").value;
    const people = $("#rsvPeople").value;
    const note = $("#rsvNote").value.trim();

    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      toast("Informe um WhatsApp válido com DDD", "error");
      $("#rsvPhone").focus();
      return;
    }

    const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR", {
      day: "2-digit", month: "2-digit", year: "numeric",
    });

    const lines = [
      "*PEDIDO DE RESERVA — Lanchonete do Federic*",
      "",
      `*Nome:* ${name}`,
      `*WhatsApp:* ${phone}`,
      `*Unidade:* ${unit}`,
      `*Data:* ${formattedDate}`,
      `*Horário:* ${time}`,
      `*Pessoas:* ${people}`,
    ];

    if (note) lines.push(`*Observação:* ${note}`);
    lines.push("", "Aguardo a confirmação. Obrigado(a)!");

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
    toast("Abrindo o WhatsApp para confirmar sua reserva...");
  });
}

/* ============================ NEWSLETTER ============================ */

function setupNewsletter() {
  const form = $("#newsletterForm");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#newsEmail");
    const email = input.value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast("Digite um e-mail válido", "error");
      input.focus();
      return;
    }

    toast("Cadastro confirmado! Em breve você recebe novidades.");
    form.reset();
  });
}

/* ============================ NAVEGAÇÃO / UI ============================ */

function setupMobileMenu() {
  if (!mobileMenuBtn || !mobileMenu) return;

  const closeMenu = (focusButton = false) => {
    mobileMenu.classList.remove("open");
    mobileMenuBtn.classList.remove("is-open");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
    mobileMenuBtn.setAttribute("aria-label", "Abrir menu");
    mobileMenu.setAttribute("aria-hidden", "true");
    mobileMenu.inert = true;
    if (focusButton) mobileMenuBtn.focus();
  };

  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = !mobileMenu.classList.contains("open");
    mobileMenu.classList.toggle("open", isOpen);
    mobileMenuBtn.classList.toggle("is-open", isOpen);
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    mobileMenuBtn.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    mobileMenu.inert = !isOpen;
  });

  $$("a", mobileMenu).forEach((link) => link.addEventListener("click", () => closeMenu(false)));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu(true);
  });
}

function setupScrollEffects() {
  const onScroll = () => {
    const scrolled = window.scrollY > 8;
    header?.classList.toggle("shadow-soft", scrolled);

    if (backToTop) {
      const visible = window.scrollY > 500;
      backToTop.classList.toggle("opacity-0", !visible);
      backToTop.classList.toggle("pointer-events-none", !visible);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener("click", () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  const sections = ["inicio", "cardapio", "delivery", "unidades", "reservas", "sobre"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = $$("[data-nav]");

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.toggle("active", link.dataset.nav === entry.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px", threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }
}

function setupReveal() {
  const elements = $$("[data-reveal]");
  if (!elements.length) return;

  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  elements.forEach((element) => element.classList.add("reveal"));

  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      instance.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });

  elements.forEach((element) => observer.observe(element));
}

function setupOpenStatus() {
  const label = $("#openStatus");
  if (!label) return;
  const hour = new Date().getHours();
  const isOpen = hour >= 11 && hour < 23;
  label.textContent = isOpen ? "Aberto agora · peça até 23h" : "Fechado agora · abrimos às 11h";
}

/* ============================ EVENTOS GLOBAIS ============================ */

function setupEvents() {
  $("#cartBtn")?.addEventListener("click", openCart);
  closeCartBtn?.addEventListener("click", closeCart);
  cartOverlay?.addEventListener("click", closeCart);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && cartDrawer && !cartDrawer.classList.contains("closed")) {
      closeCart();
    }
    if (event.key === "Tab" && cartDrawer && !cartDrawer.classList.contains("closed")) {
      trapFocus(event);
    }
  });

  cartShopBtn?.addEventListener("click", () => {
    closeCart();
    document.getElementById("cardapio")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  cartItems?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const { cartAction, id } = button.dataset;
    if (cartAction === "inc") changeQuantity(id, 1);
    if (cartAction === "dec") changeQuantity(id, -1);
    if (cartAction === "remove") removeItem(id);
  });

  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    if (addButton) {
      event.preventDefault();
      addToCart(addButton.dataset.add);
      return;
    }

    const resetButton = event.target.closest("[data-reset-menu]");
    if (resetButton) {
      searchTerm = "";
      activeCategory = "todos";
      if (menuSearch) menuSearch.value = "";
      renderFilters();
      renderMenu();
    }
  });

  menuFilters?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cat]");
    if (!button) return;
    activeCategory = button.dataset.cat;
    renderFilters();
    renderMenu();
  });

  menuSearch?.addEventListener("input", (event) => {
    searchTerm = event.target.value;
    renderMenu();
  });

  $$('input[name="fulfillment"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      fulfillment = radio.value;
      const isDelivery = fulfillment === "delivery";
      deliveryFields?.classList.toggle("hidden", !isDelivery);
      pickupFields?.classList.toggle("hidden", isDelivery);
      updateTotals();
    });
  });

  couponBtn?.addEventListener("click", applyCoupon);
  couponInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyCoupon();
    }
  });

  checkoutBtn?.addEventListener("click", checkout);
}

/* ============================ INICIALIZAÇÃO ============================ */

function init() {
  // Atualiza todos os links de WhatsApp a partir do CONFIG.
  $$('a[href*="wa.me/"]').forEach((link) => {
    link.href = link.href.replace(/wa\.me\/\d+/, `wa.me/${CONFIG.whatsapp}`);
  });

  const year = new Date().getFullYear();
  const yearElement = $("#year");
  if (yearElement) yearElement.textContent = String(year);

  renderFilters();
  renderMenu();
  renderCart();
  updateCouponUI();
  updateCartBadge();

  const isDelivery = fulfillment === "delivery";
  deliveryFields?.classList.toggle("hidden", !isDelivery);
  pickupFields?.classList.toggle("hidden", isDelivery);

  cartDrawer?.setAttribute("aria-hidden", "true");

  setupMobileMenu();
  setupScrollEffects();
  setupReveal();
  setupReservation();
  setupNewsletter();
  setupOpenStatus();
  setupEvents();
  updateTotals();
  refreshIcons();
}

init();
