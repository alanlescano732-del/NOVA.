/* ==========================================================================
   NOVA — script.js
   Datos de producto + lógica de carrito (compartido por todas las páginas)
   + interacciones de interfaz (menú móvil, filtros, formularios, etc.)
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. CATÁLOGO DE PRODUCTOS
   Fuente única de verdad. tienda.html, cada producto-*.html y carrito.html
   leen de acá. Para agregar un producto nuevo, sumá un objeto al array
   y creá su página con el mismo "id" (ver producto-remera-basic.html
   como plantilla para copiar).
   -------------------------------------------------------------------------- */
const NOVA_PRODUCTS = [
  {
    id: "remera-basic",
    name: "Remera NOVA Basic",
    category: "remeras",
    categoryLabel: "Remeras",
    price: 10000,
    sizes: ["S", "M", "L", "XL"],
    colors: [
     { name: "Blanco", hex: "#F5F5F1" },
    ],
    featured: false,
    description: "La remera de fondo de armario. Algodón peinado 24/1, corte recto y cuello redondo reforzado. Pensada para durar temporada tras temporada.",
    details: ["Algodón peinado 24/1, 180g", "Corte recto, cuello redondo reforzado", "Estampa NOVA en manga", "Lavar con colores similares, no usar secadora"],
    tone: "paper"
  },
  {
    id: "remera-graphic",
    name: "Remera Graphic Star",
    category: "remeras",
    categoryLabel: "Remeras",
    price: 12000,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Negro", hex: "#121212" },
    
    ],
    featured: true,
    description: "Estampa a puro relieve en frente y espalda. Algodón pesado 220g para que la gráfica no pierda forma con los lavados.",
    details: ["Algodón pesado 220g", "Estampa en relieve frente y espalda", "Corte regular", "Lavar del revés, no planchar la estampa"],
    tone: "ink"
  },
  {
    id: "buzo-oversize",
    name: "Buzo NOVA Oversize",
    category: "buzos",
    categoryLabel: "Buzos",
    price: 150000,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Negro", hex: "#121212" },
    ],
    featured: false,
    description: "Frisa interior extra pesada, calce oversize y puños acanalados. El básico que se pone con todo.",
    details: ["Frisa interior extra pesada 320g", "Calce oversize", "Puños y cintura acanalados", "Cuello redondo reforzado"],
    tone: "paper"
  },
  {
    id: "hoodie-essential",
    name: "Hoodie Essential",
    category: "buzos",
    categoryLabel: "Buzos",
    price: 100000,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Negro", hex: "#121212" },
    ],
    featured: true,
    description: "Capucha forrada, bolsillo canguro y cordones planos. El hoodie insignia de NOVA, en versión unisex.",
    details: ["Capucha forrada con cordones planos", "Bolsillo canguro frontal", "Frisa 340g, calce unisex", "Etiqueta NOVA tejida en puño"],
    tone: "ink"
  },
  {
    id: "cargo-nova",
    name: "Cargo NOVA",
    category: "pantalones",
    categoryLabel: "Pantalones",
    price: 55500,
    sizes: ["38", "40", "42", "44"],
    colors: [
     { name: "Negro", hex: "#121212" },
    ],
    featured: true,
    description: "Cargo de gabardina reforzada con seis bolsillos funcionales y cintura ajustable. Calce relajado.",
    details: ["Gabardina reforzada", "6 bolsillos funcionales", "Cintura con cordón ajustable", "Calce relajado, largo total"],
    tone: "paper"
  },
  {
    id: "jogger-street",
    name: "Jogger Street",
    category: "pantalones",
    categoryLabel: "Pantalones",
    price: 20000,
    sizes: ["38", "40", "42", "44"],
    colors: [
   
      { name: "Gris Melange", hex: "#8C8C86" }
    ],
    featured: false,
    description: "Jogger de algodón con puño elastizado en el tobillo. Cómodo para el día, prolijo para la noche.",
    details: ["Algodón con elastano, calce cómodo", "Puño elastizado en el tobillo", "Bolsillos laterales y trasero", "Cintura con elástico y cordón"],
    tone: "paper"
  },
  {
    id: "gorra-nova",
    name: "Gorra NOVA",
    category: "accesorios",
    categoryLabel: "Accesorios",
    price: 12500,
    sizes: ["Único"],
    colors: [
      { name: "Gris", hex: "#929292" },
      
    ],
    featured: true,
    description: "Gorra de seis paneles con logo bordado en 3D y cierre trasero ajustable.",
    details: ["Estructura de seis paneles", "Logo NOVA bordado en 3D", "Cierre trasero ajustable", "Visera plana"],
    tone: "ink"
  },
  {
    id: "rinonera-urban",
    name: "Riñonera Urban",
    category: "accesorios",
    categoryLabel: "Accesorios",
    price: 15000,
    sizes: ["Único"],
    colors: [
      { name: "Negro", hex: "#121212" },
    ],
    featured: false,
    description: "Riñonera de lona resistente al agua con compartimento acolchado para celular.",
    details: ["Lona resistente al agua", "Compartimento acolchado para celular", "Correa regulable", "Cierre con cursor doble"],
    tone: "paper"
  }
];

/* --------------------------------------------------------------------------
   2. UTILIDADES
   -------------------------------------------------------------------------- */
function formatPrice(value){
  return "$" + value.toLocaleString("es-AR");
}

function getProductById(id){
  return NOVA_PRODUCTS.find(function(p){ return p.id === id; });
}

function getQueryParam(name){
  return new URLSearchParams(window.location.search).get(name);
}

/* --------------------------------------------------------------------------
   3. CARRITO (persistido en localStorage)
   Estructura guardada: [{ id, size, color, qty }, ...]
   -------------------------------------------------------------------------- */
const CART_KEY = "nova_cart";

function getCart(){
  try{
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){
    return [];
  }
}

function saveCart(cart){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function addToCart(productId, size, color, qty){
  qty = qty || 1;
  const cart = getCart();
  const existing = cart.find(function(item){
    return item.id === productId && item.size === size && item.color === color;
  });
  if (existing){
    existing.qty += qty;
  } else {
    cart.push({ id: productId, size: size, color: color, qty: qty });
  }
  saveCart(cart);
}

function updateCartItemQty(productId, size, color, qty){
  const cart = getCart();
  const item = cart.find(function(i){ return i.id === productId && i.size === size && i.color === color; });
  if (!item) return;
  item.qty = qty;
  if (item.qty <= 0){
    removeFromCart(productId, size, color);
    return;
  }
  saveCart(cart);
}

function removeFromCart(productId, size, color){
  let cart = getCart();
  cart = cart.filter(function(i){ return !(i.id === productId && i.size === size && i.color === color); });
  saveCart(cart);
}

function clearCart(){
  saveCart([]);
}

function cartItemCount(){
  return getCart().reduce(function(sum, i){ return sum + i.qty; }, 0);
}

function cartSubtotal(){
  return getCart().reduce(function(sum, i){
    const product = getProductById(i.id);
    if (!product) return sum;
    return sum + product.price * i.qty;
  }, 0);
}

function updateCartCount(){
  const el = document.getElementById("cartCount");
  if (!el) return;
  const count = cartItemCount();
  el.textContent = count;
  el.classList.add("bump");
  setTimeout(function(){ el.classList.remove("bump"); }, 200);
}

/* --------------------------------------------------------------------------
   4. RENDER: tarjeta de producto (Inicio y Tienda)
   -------------------------------------------------------------------------- */
function productCardHTML(product){
  return (
    '<article class="product-card">' +
      '<a href="producto-' + product.id + '.html" class="product-card-link">' +
        '<div class="product-card-media">' +
          '<img class="product-card-img" src="img/' + product.id + '.jpg" alt="' + product.name + '" ' +
            'data-ph-label="' + product.name + '" data-ph-tone="' + product.tone + '">' +
          '<span class="tag product-card-price">' + formatPrice(product.price) + '</span>' +
        '</div>' +
        '<span class="product-card-cat">' + product.categoryLabel + '</span>' +
        '<h3 class="product-card-name">' + product.name + '</h3>' +
      '</a>' +
    '</article>'
  );
}

function renderFeaturedGrid(){
  const grid = document.getElementById("featuredGrid");
  if (!grid) return;
  const featured = NOVA_PRODUCTS.filter(function(p){ return p.featured; });
  grid.innerHTML = featured.map(productCardHTML).join("");
  applyImagePlaceholders(grid);
}

/* --------------------------------------------------------------------------
   5. TIENDA — grilla con filtro por categoría
   -------------------------------------------------------------------------- */
function renderShopGrid(activeCategory){
  const grid = document.getElementById("shopGrid");
  if (!grid) return;
  const list = (!activeCategory || activeCategory === "todos")
    ? NOVA_PRODUCTS
    : NOVA_PRODUCTS.filter(function(p){ return p.category === activeCategory; });

  grid.innerHTML = list.length
    ? list.map(productCardHTML).join("")
    : '<p class="shop-empty">No hay productos en esta categoría todavía.</p>';

  applyImagePlaceholders(grid);

  const countEl = document.getElementById("shopCount");
  if (countEl) countEl.textContent = list.length;
}

function initShopFilters(){
  const filterBar = document.getElementById("shopFilters");
  if (!filterBar) return;

  const urlCat = getQueryParam("cat") || "todos";

  const buttons = filterBar.querySelectorAll(".filter-btn");
  buttons.forEach(function(btn){
    if (btn.dataset.cat === urlCat) btn.classList.add("is-active");
    else btn.classList.remove("is-active");

    btn.addEventListener("click", function(){
      buttons.forEach(function(b){ b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      renderShopGrid(btn.dataset.cat);
      const url = new URL(window.location);
      if (btn.dataset.cat === "todos") url.searchParams.delete("cat");
      else url.searchParams.set("cat", btn.dataset.cat);
      window.history.replaceState({}, "", url);
    });
  });

  renderShopGrid(urlCat);
}

/* --------------------------------------------------------------------------
   6. PÁGINA DE PRODUCTO INDIVIDUAL
   Cada producto-*.html define window.NOVA_CURRENT_PRODUCT_ID antes de
   cargar este script. A partir de ese id se completa toda la página.
   -------------------------------------------------------------------------- */
function initProductPage(){
  const productId = window.NOVA_CURRENT_PRODUCT_ID;
  if (!productId) return;

  const product = getProductById(productId);
  const root = document.getElementById("productRoot");
  if (!product || !root) return;

  let selectedSize = product.sizes[0];
  let selectedColor = product.colors[0].name;
  let qty = 1;

  document.title = product.name + " — NOVA";

  // Imagen
  const img = document.getElementById("productImg");
  img.src = "img/" + product.id + ".jpg";
  img.alt = product.name;
  img.setAttribute("data-ph-label", product.name);
  img.setAttribute("data-ph-tone", product.tone);
  applyImagePlaceholders(root);

  // Texto
  document.getElementById("productCat").textContent = product.categoryLabel;
  document.getElementById("productName").textContent = product.name;
  document.getElementById("productPrice").textContent = formatPrice(product.price);
  document.getElementById("productDesc").textContent = product.description;

  const detailsList = document.getElementById("productDetails");
  detailsList.innerHTML = product.details.map(function(d){ return "<li>" + d + "</li>"; }).join("");

  // Selector de talle
  const sizeWrap = document.getElementById("sizeOptions");
  sizeWrap.innerHTML = product.sizes.map(function(size, i){
    return '<button type="button" class="size-btn' + (i === 0 ? ' is-selected' : '') + '" data-size="' + size + '">' + size + '</button>';
  }).join("");
  sizeWrap.querySelectorAll(".size-btn").forEach(function(btn){
    btn.addEventListener("click", function(){
      sizeWrap.querySelectorAll(".size-btn").forEach(function(b){ b.classList.remove("is-selected"); });
      btn.classList.add("is-selected");
      selectedSize = btn.dataset.size;
    });
  });

  // Selector de color
  const colorWrap = document.getElementById("colorOptions");
  colorWrap.innerHTML = product.colors.map(function(c, i){
    return '<button type="button" class="color-swatch' + (i === 0 ? ' is-selected' : '') +
      '" data-color="' + c.name + '" style="--swatch:' + c.hex + '" aria-label="' + c.name + '" title="' + c.name + '"></button>';
  }).join("");
  const colorLabel = document.getElementById("colorLabel");
  colorLabel.textContent = product.colors[0].name;
  colorWrap.querySelectorAll(".color-swatch").forEach(function(btn){
    btn.addEventListener("click", function(){
      colorWrap.querySelectorAll(".color-swatch").forEach(function(b){ b.classList.remove("is-selected"); });
      btn.classList.add("is-selected");
      selectedColor = btn.dataset.color;
      colorLabel.textContent = selectedColor;
    });
  });

  // Selector de cantidad
  const qtyValue = document.getElementById("qtyValue");
  document.getElementById("qtyMinus").addEventListener("click", function(){
    qty = Math.max(1, qty - 1);
    qtyValue.textContent = qty;
  });
  document.getElementById("qtyPlus").addEventListener("click", function(){
    qty = Math.min(10, qty + 1);
    qtyValue.textContent = qty;
  });

  // Agregar al carrito
  const addBtn = document.getElementById("addToCartBtn");
  const feedback = document.getElementById("addToCartFeedback");
  addBtn.addEventListener("click", function(){
    addToCart(product.id, selectedSize, selectedColor, qty);
    feedback.textContent = "Agregado: " + qty + " × " + product.name + " (" + selectedSize + " / " + selectedColor + ")";
    feedback.classList.add("is-visible");
    clearTimeout(window.__novaFeedbackTimeout);
    window.__novaFeedbackTimeout = setTimeout(function(){
      feedback.classList.remove("is-visible");
    }, 2600);
  });

  // Productos relacionados (misma categoría, excluyendo el actual)
  const relatedGrid = document.getElementById("relatedGrid");
  if (relatedGrid){
    const related = NOVA_PRODUCTS.filter(function(p){ return p.category === product.category && p.id !== product.id; }).slice(0, 4);
    relatedGrid.innerHTML = related.map(productCardHTML).join("");
    applyImagePlaceholders(relatedGrid);
  }
}

/* --------------------------------------------------------------------------
   7. PÁGINA DE CARRITO
   -------------------------------------------------------------------------- */
function cartRowHTML(item){
  const product = getProductById(item.id);
  if (!product) return "";
  const lineTotal = product.price * item.qty;
  return (
    '<div class="cart-row" data-id="' + item.id + '" data-size="' + item.size + '" data-color="' + item.color + '">' +
      '<div class="cart-row-media">' +
        '<img src="img/' + product.id + '.jpg" alt="' + product.name + '" data-ph-label="' + product.name + '" data-ph-tone="' + product.tone + '">' +
      '</div>' +
      '<div class="cart-row-info">' +
        '<a href="producto-' + product.id + '.html" class="cart-row-name">' + product.name + '</a>' +
        '<span class="cart-row-meta">Talle ' + item.size + ' · ' + item.color + '</span>' +
        '<button type="button" class="cart-row-remove">Eliminar</button>' +
      '</div>' +
      '<div class="cart-row-qty">' +
        '<button type="button" class="qty-btn cart-qty-minus" aria-label="Restar cantidad">−</button>' +
        '<span class="qty-value">' + item.qty + '</span>' +
        '<button type="button" class="qty-btn cart-qty-plus" aria-label="Sumar cantidad">+</button>' +
      '</div>' +
      '<div class="cart-row-price">' + formatPrice(product.price) + '</div>' +
      '<div class="cart-row-total">' + formatPrice(lineTotal) + '</div>' +
    '</div>'
  );
}

function renderCartPage(){
  const list = document.getElementById("cartList");
  if (!list) return;

  const cart = getCart();
  const emptyState = document.getElementById("cartEmpty");
  const summary = document.getElementById("cartSummary");

  if (!cart.length){
    list.innerHTML = "";
    if (emptyState) emptyState.style.display = "flex";
    if (summary) summary.style.display = "none";
    return;
  }

  if (emptyState) emptyState.style.display = "none";
  if (summary) summary.style.display = "flex";

  list.innerHTML = cart.map(cartRowHTML).join("");
  applyImagePlaceholders(list);

  list.querySelectorAll(".cart-row").forEach(function(row){
    const id = row.dataset.id, size = row.dataset.size, color = row.dataset.color;
    const item = cart.find(function(i){ return i.id === id && i.size === size && i.color === color; });

    row.querySelector(".cart-qty-plus").addEventListener("click", function(){
      updateCartItemQty(id, size, color, item.qty + 1);
      renderCartPage();
    });
    row.querySelector(".cart-qty-minus").addEventListener("click", function(){
      updateCartItemQty(id, size, color, item.qty - 1);
      renderCartPage();
    });
    row.querySelector(".cart-row-remove").addEventListener("click", function(){
      removeFromCart(id, size, color);
      renderCartPage();
    });
  });

  updateCartTotals();
}

function updateCartTotals(){
  const subtotal = cartSubtotal();
  const shipping = subtotal > 0 ? 4999 : 0;
  const total = subtotal + shipping;

  const subtotalEl = document.getElementById("cartSubtotal");
  const shippingEl = document.getElementById("cartShipping");
  const totalEl = document.getElementById("cartTotal");
  if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
  if (shippingEl) shippingEl.textContent = formatPrice(shipping);
  if (totalEl) totalEl.textContent = formatPrice(total);
}

function initCheckout(){
  const btn = document.getElementById("checkoutBtn");
  const modal = document.getElementById("checkoutModal");
  if (!btn || !modal) return;

  btn.addEventListener("click", function(){
    if (!getCart().length) return;
    modal.classList.add("is-visible");
  });

  const closeBtn = document.getElementById("checkoutModalClose");
  if (closeBtn){
    closeBtn.addEventListener("click", function(){
      modal.classList.remove("is-visible");
      clearCart();
      renderCartPage();
    });
  }
}

/* --------------------------------------------------------------------------
   8. PLACEHOLDERS DE IMAGEN
   Si el archivo real todavía no existe en /img, se reemplaza el <img>
   por un bloque con el nombre del producto. En cuanto agregues la foto
   real en /img con el mismo nombre de archivo, esta capa desaparece sola.
   -------------------------------------------------------------------------- */
function applyImagePlaceholders(scope){
  const root = scope || document;
  const imgs = root.querySelectorAll("img[data-ph-label]");
  imgs.forEach(function(img){
    img.addEventListener("error", function(){
      const label = img.getAttribute("data-ph-label") || "NOVA";
      const tone = img.getAttribute("data-ph-tone") || "paper";
      const div = document.createElement("div");
      div.className = img.className + " ph-img ph-tone-" + tone;
      div.setAttribute("aria-hidden", "true");
      div.innerHTML = "<span>" + label + "</span>";
      img.replaceWith(div);
    }, { once:true });
  });
}

/* --------------------------------------------------------------------------
   9. MENÚ MÓVIL
   -------------------------------------------------------------------------- */
function initMobileMenu(){
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", function(){
    const isOpen = nav.classList.toggle("is-open");
    toggle.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  nav.querySelectorAll(".nav-link").forEach(function(link){
    link.addEventListener("click", function(){
      nav.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* --------------------------------------------------------------------------
   10. FORMULARIOS (visuales — sin backend)
   -------------------------------------------------------------------------- */
function initCtaForm(){
  const form = document.getElementById("ctaForm");
  if (!form) return;
  form.addEventListener("submit", function(e){
    e.preventDefault();
    const input = form.querySelector("input");
    const btn = form.querySelector("button");
    const originalText = btn.textContent;
    btn.textContent = "¡Listo! ✓";
    btn.disabled = true;
    setTimeout(function(){
      btn.textContent = originalText;
      btn.disabled = false;
      input.value = "";
    }, 2200);
  });
}

function initContactForm(){
  const form = document.getElementById("contactForm");
  if (!form) return;
  const confirmation = document.getElementById("contactConfirmation");
  form.addEventListener("submit", function(e){
    e.preventDefault();
    form.style.display = "none";
    if (confirmation) confirmation.classList.add("is-visible");
  });
}

/* --------------------------------------------------------------------------
   11. INIT
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function(){
  initMobileMenu();
  initCtaForm();
  initContactForm();
  renderFeaturedGrid();
  initShopFilters();
  initProductPage();
  renderCartPage();
  initCheckout();
  applyImagePlaceholders();
  updateCartCount();
});
