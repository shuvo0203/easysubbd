var DEFAULT_SLIDER_POSTERS = [
  {
    id: 1,
    url: "https://picsum.photos/seed/chatgpt/1200/600",
    title: "ChatGPT Plus Access",
    subtitle: "Unlock GPT-4 Power",
    tag: "TRENDING",
  },
  {
    id: 2,
    url: "https://picsum.photos/seed/netflixhero/1200/600",
    title: "Netflix Premium 4K",
    subtitle: "Watch Anywhere, Anytime",
    tag: "BEST SELLER",
  },
];
var SLIDER_POSTERS =
  JSON.parse(localStorage.getItem("slider")) || DEFAULT_SLIDER_POSTERS;
var DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Nord Vpn (Copy)",
    description: "Secure & Private VPN Service",
    price: 150,
    oldPrice: 350,
    image: "https://picsum.photos/seed/nordvpn/400/400",
    category: "Premium Apps",
    badge: "Sale",
  },
  {
    id: 2,
    name: "Express Vpn (Copy)",
    description: "High Speed VPN Service",
    price: 250,
    oldPrice: 450,
    image: "https://picsum.photos/seed/expressvpn/400/400",
    category: "Premium Apps",
    badge: "Sale",
  },
  {
    id: 3,
    name: "Surfshark Vpn (Copy)",
    description: "Unlimited Devices VPN",
    price: 200,
    oldPrice: 400,
    image: "https://picsum.photos/seed/surfshark/400/400",
    category: "Premium Apps",
    badge: "Sale",
  },
  {
    id: 4,
    name: "CyberGhost Vpn (Copy)",
    description: "Privacy Focused VPN",
    price: 180,
    oldPrice: 380,
    image: "https://picsum.photos/seed/cyberghost/400/400",
    category: "Premium Apps",
    badge: "Sale",
  },
  {
    id: 5,
    name: "Netflix Premium (1 Month)",
    description: "4K UHD + 4 Screens",
    price: 350,
    oldPrice: 500,
    image: "https://picsum.photos/seed/netflix/400/400",
    category: "Streaming Services",
    badge: "Sale",
  },
  {
    id: 6,
    name: "Spotify Premium (1 Year)",
    description: "Ad-free Music + Offline",
    price: 1200,
    oldPrice: 1500,
    image: "https://picsum.photos/seed/spotify/400/400",
    category: "Streaming Services",
    badge: "Sale",
  },
];
var DEFAULT_CATEGORIES = [
  { name: "Streaming Services", icon: "🎬" },
  { name: "Educational Tools", icon: "📚" },
  { name: "Premium Apps", icon: "🚀" },
  { name: "Gaming", icon: "🎮" },
];
var PRODUCTS = JSON.parse(localStorage.getItem("products")) || DEFAULT_PRODUCTS,
  CATEGORIES =
    JSON.parse(localStorage.getItem("categories")) || DEFAULT_CATEGORIES,
  IS_DATA_LOADED = !1;
var FAQS = [
  {
    question: "আমাদের সার্ভিস কী?",
    answer:
      "আমরা বাংলাদেশের একটি নির্ভরযোগ্য ডিজিটাল সাবস্কিপশন সার্ভিস প্ল্যাটফর্ম, যেখানে আপনি খুব সহজেই নেটফ্লিক্স, স্পটিফাই, ক্যানভাসসহ বিভিন্ন প্রিমিয়াম অ্যাপের সাবস্কিপশন সাশ্রয়ী মূল্যে কিনতে পারেন।",
  },
  {
    question: "কীভাবে সাবস্কিপশন অর্ডার করতে পারি?",
    answer:
      "আমাদের ওয়েবসাইট থেকে আপনার পছন্দের প্রোডাক্টটি সিলেক্ট করুন, 'Add to Cart' বাটনে ক্লিক করুন এবং চেকআউট পেজে গিয়ে আপনার প্রয়োজনীয় তথ্য দিয়ে অর্ডার সম্পন্ন করুন।",
  },
  {
    question: "পেমেন্টের জন্য কোন কোন উপায় ব্যবহার করা যায়?",
    answer:
      "আমরা বিকাশ, নগদ, রকেট এবং যেকোনো লোকাল ব্যাংক কার্ডের মাধ্যমে পেমেন্ট গ্রহণ করি।",
  },
  {
    question: "সাবস্কিপশন কাজ না করলে কী করতে হবে?",
    answer:
      "যদি আপনার সাবস্কিপশনে কোনো সমস্যা হয়, তবে আমাদের হোয়াটসঅ্যাপে যোগাযোগ করুন। আমাদের সাপোর্ট টিম দ্রুত আপনার সমস্যার সমাধান করে দিবে।",
  },
  {
    question: "অর্ডার করার পরে সাবস্কিপশন কখন পাবো?",
    answer:
      "অর্ডার করার সাধারণত ৫ থেকে ৩০ মিনিটের মধ্যে আপনি আপনার ইমেইল অথবা হোয়াটসঅ্যাপে সাবস্কিপশন ডিটেইলস পেয়ে যাবেন।",
  },
];
var cart = JSON.parse(localStorage.getItem("cart")) || [],
  orders = JSON.parse(localStorage.getItem("orders")) || [],
  users = JSON.parse(localStorage.getItem("easysub_users")) || [],
  currentUser =
    JSON.parse(localStorage.getItem("easysub_current_user")) || null,
  currentSlide = 0,
  selectedCategory = null,
  selectedPaymentMethod = "bkash",
  currentTip = 0,
  selectedTipType = "fixed",
  selectedTipValue = 0,
  currentSort = null,
  filterState = { minPrice: null, maxPrice: null, category: null },
  sliderInterval,
  isSignUp = !1,
  heroSlider,
  sliderDots,
  productGrid,
  topPicksGrid,
  faqContainer,
  cartItemsContainer,
  cartCountElements,
  cartTotalElement,
  checkoutItemsContainer,
  checkoutTotalElement,
  orderListContainer;

async function reportSystemError(e, t = "", n = {}) {
  try {
    await fetch("/api/logs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "customer_error",
        title: e,
        message: e,
        detail: t,
        metadata: {
          ...n,
          url: window.location.href,
          timestamp: new Date().toISOString(),
        },
      }),
    });
  } catch (r) {}
}
(!(function () {
  const e = window.fetch;
  window.fetch = async function (...t) {
    const n = await e(...t);
    return (
      t[0].toString().includes("/api/") &&
        !n.ok &&
        !t[0].toString().includes("/api/logs") &&
        "function" == typeof reportSystemError &&
        reportSystemError(`API Error: ${n.status}`, `Endpoint: ${t[0]}`, {
          status: n.status,
          url: t[0],
        }),
      n
    );
  };
})(),
  window.addEventListener("error", (e) => {
    reportSystemError("Browser Runtime Error", e.message, {
      stack: e.error?.stack,
    });
  }),
  window.addEventListener("unhandledrejection", (e) => {
    reportSystemError(
      "Unhandled Promise Rejection",
      e.reason?.message || String(e.reason),
    );
  }),
  document.addEventListener("DOMContentLoaded", initApp));
let HOME_HTML = "";
async function initApp() {
  const e = document.getElementById("main-view");
  (e && !HOME_HTML && (HOME_HTML = e.innerHTML),
    (heroSlider = document.getElementById("hero-slider")),
    (productGrid = document.getElementById("product-grid")),
    (topPicksGrid = document.getElementById("top-picks-grid")),
    (faqContainer = document.getElementById("faq-container")),
    (cartItemsContainer = document.getElementById("cart-items")),
    (cartCountElements = [
      document.getElementById("cart-count"),
      document.getElementById("cart-count-sidebar"),
    ]),
    (cartTotalElement = document.getElementById("cart-total")),
    (checkoutItemsContainer = document.getElementById("checkout-items")),
    (checkoutTotalElement = document.getElementById("checkout-total")),
    (orderListContainer = document.getElementById("order-list")),
    await initData(),
    handleRouting(),
    window.addEventListener("popstate", handleRouting),
    safeCreateIcons(),
    renderSlider(),
    renderFAQs(),
    updateCartUI(),
    updateAuthUI(),
    renderCheckoutSummary(),
    setupEventListeners(),
    populateCategoryFilter(),
    setupNewsletter());
}
function setupNewsletter() {
  const e = document.getElementById("newsletter-btn"),
    t = document.getElementById("newsletter-email");
  e &&
    t &&
    e.addEventListener("click", async () => {
      const n = t.value.trim();
      if (n)
        try {
          const a = await fetch("/api/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: "Newsletter",
              phone: n,
              password:
                "newsletter_user_" + Math.random().toString(36).substr(2, 5),
            }),
          });
          a.ok
            ? (showToast("Subscribed successfully!"), (t.value = ""))
            : showToast(
                (await a.json()).error || "Subscription failed",
                "error",
              );
        } catch (r) {
          showToast("Something went wrong", "error");
        }
      else showToast("Please enter your WhatsApp Number", "error");
    });
}
function populateCategoryFilter() {
  const e = document.getElementById("category-filter");
  e &&
    (e.innerHTML =
      '<option value="">All Categories</option>' +
      CATEGORIES.map(
        (e) => `<option value="${e.name}">${e.name}</option>`,
      ).join(""));
}

async function initData() {
  const e = localStorage.getItem("products") || localStorage.getItem("slider"),
    t = async (e) => {
      try {
        const t = await fetch(
          e + (e.includes("?") ? "&" : "?") + "t=" + Date.now(),
        );
        if (!t.ok) throw new Error(`HTTP ${t.status}`);
        return await t.json();
      } catch (n) {
        return null;
      }
    };
  try {
    await new Promise((e) => setTimeout(e, 800));
    const [n, a, r] = await Promise.all([
      t("/api/products"),
      t("/api/categories"),
      t("/api/slider"),
    ]);
    if (
      (n &&
        Array.isArray(n) &&
        ((PRODUCTS = n),
        localStorage.setItem("products", JSON.stringify(PRODUCTS)),
        renderProducts()),
      a &&
        Array.isArray(a) &&
        ((CATEGORIES = a),
        localStorage.setItem("categories", JSON.stringify(CATEGORIES)),
        renderCategories()),
      r &&
        Array.isArray(r) &&
        ((SLIDER_POSTERS = r),
        localStorage.setItem("slider", JSON.stringify(SLIDER_POSTERS)),
        renderSlider()),
      currentUser && currentUser.phone)
    ) {
      const i = await t(
        `/api/orders?phone=${encodeURIComponent(currentUser.phone)}`,
      );
      i &&
        Array.isArray(i) &&
        ((orders = i), localStorage.setItem("orders", JSON.stringify(orders)));
    } else orders = JSON.parse(localStorage.getItem("orders")) || [];
  } catch (c) {
    (e ||
      ((PRODUCTS = DEFAULT_PRODUCTS),
      (SLIDER_POSTERS = DEFAULT_SLIDER_POSTERS)),
      renderSlider(),
      renderProducts());
  }
  ((IS_DATA_LOADED = !0),
    document.dispatchEvent(
      new CustomEvent("dataLoaded", { detail: { products: PRODUCTS } }),
    ),
    renderCategories(),
    setInterval(async () => {
      try {
        const e = await fetch("/api/slider?t=" + Date.now());
        if (e.ok) {
          const t = await e.json();
          Array.isArray(t) &&
            JSON.stringify(t) !== JSON.stringify(SLIDER_POSTERS) &&
            ((SLIDER_POSTERS = t),
            localStorage.setItem("slider", JSON.stringify(SLIDER_POSTERS)),
            renderSlider());
        }
      } catch (n) {}
    }, 6e4));
}
function safeCreateIcons() {
  window.lucide && lucide.createIcons();
}
function safeSetClick(e, t) {
  const n = document.getElementById(e);
  n && (n.onclick = t);
}
function safeSetSubmit(e, t) {
  const n = document.getElementById(e);
  n && (n.onsubmit = t);
}
function safeSetInput(e, t) {
  const n = document.getElementById(e);
  n && (n.oninput = t);
}
function renderCategories() {}

const SLIDER_DURATION = 8e3;
function renderSlider() {
  heroSlider &&
    0 !== SLIDER_POSTERS.length &&
    ((heroSlider.innerHTML = SLIDER_POSTERS.map(
      (e, t) => `
        <div class="slide slider-item absolute inset-0 transition-all duration-1000 ease-in-out ${0 === t ? "active opacity-100" : "opacity-0"}" data-index="${t}">
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10"></div>
            <img src="${e.url}" class="w-full h-full object-cover" alt="Slide ${t + 1}" loading="lazy">
        </div>
    `,
    ).join("")),
    renderSliderDots(),
    startSliderAutoPlay());
}
function renderSliderDots() {
  const e = document.getElementById("slider-dots");
  e &&
    (e.innerHTML = SLIDER_POSTERS.map(
      (e, t) => `
        <button class="w-2 h-2 rounded-full transition-all duration-500 ${0 === t ? "bg-blue-600 w-8 opacity-100" : "bg-white/20 opacity-50 hover:opacity-100"}" 
                onclick="goToSlide(${t})" data-index="${t}"></button>
    `,
    ).join(""));
}
function updateSlider() {
  if (heroSlider) {
    const e = heroSlider.querySelectorAll(".slider-item"),
      t = document.querySelectorAll("#slider-dots button");
    (e.forEach((e, t) => {
      t === currentSlide
        ? (e.classList.add("active", "opacity-100"),
          e.classList.remove("opacity-0"))
        : (e.classList.remove("active", "opacity-100"),
          e.classList.add("opacity-0"));
    }),
      t.forEach((e, t) => {
        t === currentSlide
          ? (e.classList.add("bg-blue-600", "w-8", "opacity-100"),
            e.classList.remove("bg-white/20", "opacity-50"))
          : (e.classList.remove("bg-blue-600", "w-8", "opacity-100"),
            e.classList.add("bg-white/20", "opacity-50"));
      }));
  }
}
((window.nextSlide = function () {
  ((currentSlide = (currentSlide + 1) % SLIDER_POSTERS.length), updateSlider());
}),
  (window.goToSlide = function (e) {
    ((currentSlide = e), updateSlider(), startSliderAutoPlay());
  }),
  (window.prevSlide = function () {
    ((currentSlide =
      (currentSlide - 1 + SLIDER_POSTERS.length) % SLIDER_POSTERS.length),
      updateSlider());
  }));
function startSliderAutoPlay() {
  (sliderInterval && clearInterval(sliderInterval),
    (sliderInterval = setInterval(() => {
      nextSlide();
    }, 5e3)));
}
function handleRouting() {
  const e = window.location.pathname,
    t = document.getElementById("main-view");
  if (!t) return;
  if (e.startsWith("/product/")) {
    const n = e.split("/product/")[1].split("/")[0];
    if (n) return void renderProductDetail(n);
  }
  if ("/checkout" === e || "/checkout.html" === e) renderCheckoutPage();
  else if (
    t.innerHTML !== HOME_HTML &&
    ("/" === e || "/index.html" === e || "" === e)
  ) {
    ((t.innerHTML = HOME_HTML),
      (heroSlider = document.getElementById("hero-slider")),
      (productGrid = document.getElementById("product-grid")),
      (topPicksGrid = document.getElementById("top-picks-grid")),
      (faqContainer = document.getElementById("faq-container")),
      renderSlider(),
      renderFAQs(),
      renderProducts(),
      populateCategoryFilter(),
      setupNewsletter(),
      safeCreateIcons());
  }
}


window.renderCheckoutPage = async function(...args) {
    await import('./checkout.js');
    return window.renderCheckoutPage(...args);
};


function setupCheckoutListeners() {
  safeSetSubmit("checkout-form", handleCheckout);
  const e = document.getElementById("tip-reveal-checkbox"),
    t = document.getElementById("tip-selector-container");
  e &&
    t &&
    e.addEventListener("change", (e) => {
      e.target.checked
        ? t.classList.remove("hidden")
        : (t.classList.add("hidden"),
          (selectedTipType = "fixed"),
          (selectedTipValue = 0),
          (currentTip = 0),
          document
            .querySelectorAll(".tip-option-btn")
            .forEach((e) =>
              e.classList.remove(
                "border-primary",
                "bg-primary/20",
                "text-white",
              ),
            ),
          document.getElementById("custom-tip-input") &&
            (document.getElementById("custom-tip-input").value = ""),
          renderCheckoutSummary());
    });
  const n = document.querySelectorAll(".tip-option-btn"),
    a = document.getElementById("custom-tip-input");
  (n.forEach((e) => {
    e.addEventListener("click", () => {
      (n.forEach((e) =>
        e.classList.remove("border-primary", "bg-primary/20", "text-white"),
      ),
        a && (a.value = ""),
        e.classList.add("border-primary", "bg-primary/20", "text-white"));
      const t = e.getAttribute("data-tip-type"),
        r = parseInt(e.getAttribute("data-tip-value"));
      ("percent" === t
        ? ((selectedTipType = "percent"), (selectedTipValue = r))
        : ((selectedTipType = "fixed"),
          (selectedTipValue = r),
          (currentTip = r)),
        renderCheckoutSummary());
    });
  }),
    a &&
      a.addEventListener("input", (e) => {
        (n.forEach((e) =>
          e.classList.remove("border-primary", "bg-primary/20", "text-white"),
        ),
          (selectedTipType = "fixed"),
          (selectedTipValue = parseInt(e.target.value) || 0),
          (currentTip = selectedTipValue),
          renderCheckoutSummary());
      }));
  const r = document.querySelector('.payment-method[data-method="bkash"]');
  r && r.click();
  const i = document.getElementById("create-account-checkbox");
  i &&
    i.addEventListener("change", (e) => {
      const t = document.getElementById("account-password-field");
      (t &&
        (e.target.checked
          ? t.classList.remove("hidden")
          : t.classList.add("hidden")),
        renderCheckoutSummary());
    });
  const s = document.querySelectorAll(".payment-method");
  s.forEach((e) => {
    e.addEventListener("click", () => {
      const t = e.getAttribute("data-method");
      ((selectedPaymentMethod = t),
        s.forEach((e) => {
          e.classList.remove("border-primary", "bg-primary/5");
          const t = e.querySelector(".radio-dot");
          t && t.classList.add("hidden");
        }),
        e.classList.add("border-primary", "bg-primary/5"));
      const n = e.querySelector(".radio-dot");
      n && n.classList.remove("hidden");
      const a = document.getElementById("payment-details-container"),
        r = document.getElementById("payment-instructions"),
        i = document.getElementById("submit-btn-text"),
        c = cart.reduce((e, t) => e + t.price * t.quantity, 0);
      let o = 0;
      const l = document.getElementById("create-account-checkbox");
      l && l.checked && (o = Math.round(0.1 * c));
      const d = c - o + currentTip;
      if (a && r)
        if ("whatsapp" === t)
          (a.classList.add("hidden"),
            i &&
              (i.innerHTML =
                'অর্ডার করুন WhatsApp এ <i data-lucide="arrow-right" class="w-5 h-5 group-hover:translate-x-1 transition-transform"></i>'));
        else {
          (a.classList.remove("hidden"),
            i &&
              (i.innerHTML =
                'অর্ডার সম্পন্ন করুন <i data-lucide="arrow-right" class="w-5 h-5 group-hover:translate-x-1 transition-transform"></i>'));
          let s = "";
          ("bkash" === t
            ? (s = `
                            <div class="space-y-4">
                                <p class="font-bold text-white flex items-center gap-2"><i data-lucide="info" class="w-4 h-4 text-primary"></i> পেমেন্ট করার নিয়ম:</p>
                                <div class="bg-black/50 p-6 rounded-2xl border border-zinc-800 space-y-4">
                                    <div class="flex items-center justify-between bg-zinc-900 p-5 rounded-xl border border-zinc-700 group cursor-pointer hover:border-primary transition-all" onclick="navigator.clipboard.writeText('01777340675'); showToast('নম্বর কপি হয়েছে!', 'success')">
                                        <div>
                                            <p class="text-sm font-bold text-zinc-400 mb-1">বিকাশ নম্বর</p>
                                            <p class="text-2xl font-black text-white tracking-widest">01777340675</p>
                                        </div>
                                        <i data-lucide="copy" class="w-6 h-6 text-zinc-500 group-hover:text-primary transition-colors"></i>
                                    </div>
                                    <div class="space-y-3">
                                        <p class="text-sm">👉 <span class="text-primary font-black uppercase text-base underline">"Make Payment"</span> অপশন ব্যবহার করার জন্য অনুরোধ করা হলো। (পেমেন্ট শেষে ৪ ডিজিট দিন)</p>
                                        <p class="text-xl font-black text-white mt-4 border-t border-zinc-800 pt-4">💰 মোট পরিমাণ: <span class="text-primary text-3xl">Tk ${d}</span></p>
                                    </div>
                                </div>
                            </div>
                        `)
            : "nagad" === t
              ? (s = `
                            <div class="space-y-4">
                                <p class="font-bold text-white flex items-center gap-2"><i data-lucide="info" class="w-4 h-4 text-primary"></i> পেমেন্ট করার নিয়ম:</p>
                                <div class="bg-black/50 p-6 rounded-2xl border border-zinc-800 space-y-4">
                                    <div class="flex items-center justify-between bg-zinc-900 p-5 rounded-xl border border-zinc-700 group cursor-pointer hover:border-primary transition-all" onclick="navigator.clipboard.writeText('01634350957'); showToast('নম্বর কপি হয়েছে!', 'success')">
                                        <div>
                                            <p class="text-sm font-bold text-zinc-400 mb-1">নগদ নম্বর</p>
                                            <p class="text-2xl font-black text-white tracking-widest">01634350957</p>
                                        </div>
                                        <i data-lucide="copy" class="w-6 h-6 text-zinc-500 group-hover:text-primary transition-colors"></i>
                                    </div>
                                    <div class="space-y-3">
                                        <p class="text-sm">👉 <span class="text-orange-500 font-black uppercase text-base underline">"সেন্ড মানি"</span> অপশন ব্যবহার করুন।</p>
                                        <p class="text-xl font-black text-white mt-4 border-t border-zinc-800 pt-4">💰 মোট পরিমাণ: <span class="text-primary text-3xl">Tk ${d}</span></p>
                                    </div>
                                </div>
                            </div>
                        `)
              : "rocket" === t &&
                (s = `
                            <div class="space-y-4">
                                <p class="font-bold text-white flex items-center gap-2"><i data-lucide="info" class="w-4 h-4 text-primary"></i> পেমেন্ট করার নিয়ম:</p>
                                <div class="bg-black/50 p-6 rounded-2xl border border-zinc-800 space-y-4">
                                    <div class="flex items-center justify-between bg-zinc-900 p-5 rounded-xl border border-zinc-700 group cursor-pointer hover:border-primary transition-all" onclick="navigator.clipboard.writeText('01830036814'); showToast('নম্বর কপি হয়েছে!', 'success')">
                                        <div>
                                            <p class="text-sm font-bold text-zinc-400 mb-1">রকেট নম্বর</p>
                                            <p class="text-2xl font-black text-white tracking-widest">01830036814</p>
                                        </div>
                                        <i data-lucide="copy" class="w-6 h-6 text-zinc-500 group-hover:text-primary transition-colors"></i>
                                    </div>
                                    <div class="space-y-3">
                                        <p class="text-sm">👉 <span class="text-purple-500 font-black uppercase text-base underline">"Send Money"</span> অপশন ব্যবহার করুন।</p>
                                        <p class="text-xl font-black text-white mt-4 border-t border-zinc-800 pt-4">💰 মোট পরিমাণ: <span class="text-primary text-3xl">Tk ${d}</span></p>
                                    </div>
                                </div>
                            </div>
                        `),
            (r.innerHTML = s));
        }
      safeCreateIcons();
    });
  });
}

function renderProductDetail(e) {
  const t = document.getElementById("main-view");
  if (t) {
    const n = PRODUCTS.find((t) => t.slug === e);
    if (!n)
      return (
        (t.innerHTML = `
            <div class="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
                <div class="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mb-6 font-black text-4xl italic">!</div>
                <h2 class="text-4xl font-black tracking-tighter mb-4">Product Not Found</h2>
                <p class="text-zinc-500 mb-10 max-w-md">The product you are looking for does not exist or has been removed.</p>
                <a href="/" onclick="event.preventDefault(); window.history.pushState({}, '', '/'); handleRouting();" class="px-10 py-4 bg-primary text-white font-black uppercase tracking-widest rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-primary/20">Back to Home</a>
            </div>
        `),
        void (document.title = "Product Not Found | EasySub")
      );
    document.title = `${n.name} | EasySub`;
    const a = document.querySelector('meta[name="description"]');
    a && a.setAttribute("content", n.description || "");
    const r =
      n.variants && n.variants.length > 0
        ? n.variants
        : [{ name: "Default", price: n.price || 0, oldPrice: n.oldPrice || 0 }];
    let i = r.findIndex((e) => !0 === e.default);
    (-1 === i && (i = 0),
      "undefined" != typeof fbq &&
        fbq("track", "ViewContent", {
          content_ids: [n.id],
          content_name: n.name,
          content_type: "product",
          currency: "BDT",
          value: r[i].price,
        }),
      (t.innerHTML = `
        <div id="product-detail-view" class="container mx-auto px-4 py-12 md:py-20 animate-fade-in max-w-5xl">
            <a href="/" onclick="event.preventDefault(); window.history.pushState({}, '', '/'); handleRouting();" class="inline-flex items-center gap-2 text-zinc-500 hover:text-white transition-all mb-10 group">
                <i data-lucide="arrow-left" class="w-4 h-4 group-hover:-translate-x-1 transition-transform"></i>
                <span class="text-[10px] font-bold uppercase tracking-widest">Back to Shopping</span>
            </a>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
                <div class="space-y-6">
                    <div class="relative aspect-square rounded-[2rem] overflow-hidden border border-white/5 bg-zinc-900 shadow-2xl">
                        <img src="${n.image}" class="w-full h-full object-cover" alt="${n.name}">
                        ${n.badge ? `<div class="absolute top-6 left-6 px-4 py-1.5 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-xl shadow-primary/20">${n.badge}</div>` : ""}
                    </div>
                </div>
                <div class="flex flex-col">
                    <div class="mb-8">
                        <h1 class="text-4xl md:text-5xl font-black tracking-tighter mb-4 leading-none">${n.name}</h1>
                    </div>
                    <div class="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 mb-8">
                        <div class="flex items-baseline gap-4 mb-1">
                            <span id="display-price" class="text-5xl font-black text-primary tracking-tighter transition-all duration-300">Tk 0</span>
                            <span id="display-old-price" class="text-xl text-zinc-600 line-through font-bold transition-all duration-300"></span>
                        </div>
                        <div id="display-discount" class="inline-block px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded uppercase tracking-widest border border-emerald-500/20 transition-all duration-300"></div>
                    </div>
                    <div class="space-y-4 mb-8">
                        <h3 class="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-3">Select Duration<div class="h-px flex-1 bg-zinc-800"></div></h3>
                        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3" id="variant-grid">
                            ${r
                              .map(
                                (e, t) => `
                                <div onclick="selectVariant(${t})" class="variant-box p-4 bg-zinc-900 border border-zinc-800 rounded-2xl cursor-pointer hover:border-zinc-700 transition-all text-center group ${t === i ? "selected-variant" : ""}" data-index="${t}">
                                    <p class="font-bold text-zinc-300 text-sm group-hover:text-white transition-colors">${e.name}</p>
                                </div>
                            `,
                              )
                              .join("")}
                        </div>
                    </div>
                    <div class="space-y-4 mb-12">
                        <button id="add-to-cart-btn" onclick="handleAddToCartClick()" class="w-full py-4 bg-zinc-900 border border-zinc-800 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-zinc-800 transition-all flex items-center justify-center gap-3 group">
                            <i data-lucide="shopping-cart" class="w-5 h-5 text-primary group-hover:scale-110 transition-transform"></i>
                            <span id="add-to-cart-text">Add to Cart</span>
                        </button>
                        <button onclick="handleBuyNowClick()" class="w-full py-4 bg-primary text-white font-black uppercase tracking-widest rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 group">
                            <i data-lucide="zap" class="w-5 h-5 group-hover:scale-110 transition-transform"></i>
                            <span id="buy-now-text">Buy Now</span>
                        </button>
                    </div>
                    <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 relative overflow-hidden">
                        <div class="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>
                        <h3 class="text-xl font-bold mb-6 flex items-center gap-3"><i data-lucide="info" class="w-5 h-5 text-primary"></i> About this subscription</h3>
                        <div class="prose prose-invert max-w-none"><p class="text-zinc-400 text-sm leading-relaxed whitespace-pre-line">${n.description || "No description provided."}</p></div>
                        <div class="grid grid-cols-2 gap-6 mt-10 pt-8 border-t border-zinc-800">
                            <div class="flex items-center gap-4"><div class="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><i data-lucide="shield-check" class="w-5 h-5"></i></div><div><p class="text-[10px] font-black uppercase tracking-widest text-zinc-100">Warranty</p><p class="text-xs text-zinc-500">Full period cover</p></div></div>
                            <div class="flex items-center gap-4"><div class="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary"><i data-lucide="zap" class="w-5 h-5"></i></div><div><p class="text-[10px] font-black uppercase tracking-widest text-zinc-100">Delivery</p><p class="text-xs text-zinc-500">Instant access</p></div></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `));
  }
}
((window.addToCartByVariant = function (e, t) {
  const n = PRODUCTS.find((t) => t.id.toString() === e.toString());
  if (n) {
    const a =
        n.variants && n.variants.length > 0
          ? n.variants
          : [{ name: "Default", price: n.price || 0 }],
      r = a[t];
    if (r) {
      const i = {
          ...n,
          variant: r.name,
          price: r.price,
          variantIndex: t,
          id: `${e}-${t}`,
        },
        c = cart.find((e) => e.id === i.id);
      (c ? (c.quantity += 1) : cart.push({ ...i, quantity: 1 }),
        saveCart(),
        updateCartUI(),
        showToast("Product added to cart!"),
        openCart(),
        "undefined" != typeof fbq &&
          fbq("track", "AddToCart", {
            content_ids: [e],
            content_name: n.name,
            content_type: "product",
            currency: "BDT",
            value: r.price,
          }));
    }
  }
}),
  (window.incrementViewCount = function (e) {
    if ("undefined" != typeof PRODUCTS) {
      const t = PRODUCTS.find((t) => t.id === e || t.id == e);
      t &&
        ((t.viewCount = (t.viewCount || 0) + 1),
        localStorage.setItem("products", JSON.stringify(PRODUCTS)));
    }
  }));
function renderProducts(e = null) {
  if (productGrid && topPicksGrid) {
    let t = PRODUCTS.filter((e) => "top_picks" === e.section).sort(
        (e, t) => (e.order_index || 0) - (t.order_index || 0),
      ),
      n = PRODUCTS.filter((e) => "top_picks" !== e.section).sort(
        (e, t) => (e.order_index || 0) - (t.order_index || 0),
      );
    if (0 !== PRODUCTS.length) {
      const a = (e) => {
        const t =
            e.variants && e.variants.length > 0
              ? e.variants
              : [
                  {
                    name: "Default",
                    price: e.price || 0,
                    oldPrice: e.oldPrice || 0,
                  },
                ],
          n = Math.min(...t.map((e) => e.price)),
          a = t.find((e) => e.price === n) || t[0],
          r = a.oldPrice || e.oldPrice || 0;
        return `
            <div class="product-card bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 hover:shadow-2xl hover:shadow-white/5 transition-all duration-500 group relative flex flex-col h-full active:scale-[0.98]">
                <a href="/product/${e.slug}" class="absolute inset-0 z-10" onclick="incrementViewCount('${e.id}');"></a>
                <div class="relative aspect-square overflow-hidden bg-zinc-900">
                    <img src="${e.image}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out max-h-48 md:max-h-full" alt="${e.name}" loading="lazy" width="400" height="400">
                    ${e.badge ? `<div class="absolute top-3 left-3 px-2 py-0.5 bg-primary text-white text-[10px] font-bold uppercase tracking-wider rounded z-20">${e.badge}</div>` : ""}
                </div>
                <div class="h-[2px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:via-primary/50 transition-colors duration-500"></div>
                <div class="p-5 flex flex-col flex-grow relative z-20 text-center">
                    <div class="flex-grow mb-2">
                        <h3 class="text-sm font-medium text-zinc-300 group-hover:text-white transition-colors duration-300 leading-snug">${e.name}</h3>
                    </div>
                    <div class="flex items-center justify-center gap-2 mb-5">
                        ${r > n ? `<span class="text-xs text-zinc-500 line-through">Tk ${r}</span>` : ""}
                        <span class="text-sm font-bold text-white">Tk ${n}</span>
                    </div>
                    <div class="relative z-30 mt-auto">
                        <button class="w-full py-2.5 bg-transparent border border-white/20 text-zinc-300 text-xs font-medium tracking-wide rounded-lg group-hover:bg-white group-hover:text-black group-hover:border-white transition-all duration-300" onclick="event.preventDefault(); addToCart('${e.id}'); incrementViewCount('${e.id}');">
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `;
      };
      topPicksGrid && (topPicksGrid.innerHTML = t.map(a).join(""));
      if (productGrid) {
        let r = e ? n.filter((t) => t.category === e) : n;
        null !== filterState.minPrice &&
          (r = r.filter((e) => e.price >= filterState.minPrice));
        null !== filterState.maxPrice &&
          (r = r.filter((e) => e.price <= filterState.maxPrice));
        null !== filterState.category &&
          "" !== filterState.category &&
          (r = r.filter((e) => e.category === filterState.category));
        "low" === currentSort
          ? r.sort((e, t) => e.price - t.price)
          : "high" === currentSort && r.sort((e, t) => t.price - e.price);
        productGrid.innerHTML = r.map(a).join("");
      }
      safeCreateIcons();
    }
  }
}
function renderFAQs() {
  faqContainer &&
    ((faqContainer.innerHTML = FAQS.map(
      (e, t) => `
            <div class="faq-item border-b border-zinc-800">
                <button class="w-full py-5 flex justify-between items-center text-left focus:outline-none" onclick="toggleFAQ(${t})">
                    <span class="text-lg font-medium text-zinc-100">${e.question}</span>
                    <i data-lucide="chevron-down" class="w-5 h-5 text-zinc-400 transition-transform duration-300"></i>
                </button>
                <div class="faq-answer">
                    <p class="text-zinc-400 leading-relaxed">${e.answer}</p>
                </div>
            </div>
        `,
    ).join("")),
    safeCreateIcons());
}
((window.toggleFAQ = function (e) {
  if (faqContainer) {
    faqContainer.querySelectorAll(".faq-item").forEach((t, n) => {
      if (n === e) {
        t.classList.toggle("active");
        const r = t.querySelector('[data-lucide="chevron-down"]');
        r &&
          (r.style.transform = t.classList.contains("active")
            ? "rotate(180deg)"
            : "rotate(0)");
      } else {
        t.classList.remove("active");
        const a = t.querySelector('[data-lucide="chevron-down"]');
        a && (a.style.transform = "rotate(0)");
      }
    });
  }
}),
  (window.showToast = function (e, t = "success") {
    const n = document.createElement("div");
    ((n.className = `fixed bottom-24 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 rounded-2xl font-bold text-sm shadow-2xl transform transition-all duration-300 translate-y-10 opacity-0 ${"success" === t ? "bg-emerald-500 text-white" : "bg-red-500 text-white"}`),
      (n.innerHTML = `<div class="flex items-center gap-3"><i data-lucide="${"success" === t ? "check-circle" : "alert-circle"}" class="w-5 h-5"></i>${e}</div>`),
      document.body.appendChild(n),
      window.lucide && lucide.createIcons(),
      setTimeout(() => n.classList.remove("translate-y-10", "opacity-0"), 10),
      setTimeout(() => {
        (n.classList.add("translate-y-10", "opacity-0"),
          setTimeout(() => n.remove(), 300));
      }, 3e3));
  }),
  (window.addToCart = function (e) {
    const t = PRODUCTS.find((t) => t.id.toString() === e.toString());
    if (t) {
      const n = void 0 !== t.defaultVariantIndex ? t.defaultVariantIndex : 0,
        a =
          t.variants && t.variants.length > 0
            ? t.variants
            : [{ name: "Default", price: t.price || 0 }],
        r = a[n] || a[0],
        i = {
          ...t,
          variant: r.name,
          price: r.price,
          variantIndex: n,
          id: `${e}-${n}`,
        },
        c = cart.find((e) => e.id === i.id);
      (c ? (c.quantity += 1) : cart.push({ ...i, quantity: 1 }),
        saveCart(),
        updateCartUI(),
        showToast("Product added to cart!"),
        openCart(),
        "undefined" != typeof fbq &&
          fbq("track", "AddToCart", {
            content_ids: [e],
            content_name: t.name,
            content_type: "product",
            currency: "BDT",
            value: r.price,
          }));
    }
  }),
  (window.changeCartItemVariant = function (e, t) {
    const n = cart.findIndex((t) => t.id === e);
    if (-1 !== n) {
      const a = cart[n],
        r = e.lastIndexOf("-"),
        i = -1 !== r ? e.substring(0, r) : e,
        c = PRODUCTS.find((e) => e.id.toString() === i.toString());
      if (c) {
        const o =
            c.variants && c.variants.length > 0
              ? c.variants
              : [{ name: "Default", price: c.price || 0 }],
          l = o[t];
        if (l) {
          const d = `${i}-${t}`,
            u = cart.findIndex((e, t) => e.id === d && t !== n);
          -1 !== u
            ? ((cart[u].quantity += a.quantity), cart.splice(n, 1))
            : ((a.id = d),
              (a.variant = l.name),
              (a.price = l.price),
              (a.variantIndex = parseInt(t)));
        }
        saveCart();
        updateCartUI();
      }
    }
  }),
  (window.removeFromCart = function (e) {
    ((cart = cart.filter((t) => t.id.toString() !== e.toString())),
      saveCart(),
      updateCartUI());
  }),
  (window.updateQuantity = function (e, t) {
    const n = cart.find((t) => t.id.toString() === e.toString());
    n &&
      ((n.quantity = Math.max(1, n.quantity + t)), saveCart(), updateCartUI());
  }));

window.saveCart = async function(...args) {
    await import('./cart.js');
    return window.saveCart(...args);
};

function updateCartUI() {
  if ("undefined" != typeof PRODUCTS && PRODUCTS.length > 0) {
    const e = cart.length;
    ((cart = cart.filter((item) => {
      const t = item.id.lastIndexOf("-"),
        n = -1 !== t ? item.id.substring(0, t) : item.id;
      return PRODUCTS.some((p) => p.id.toString() === n.toString());
    })),
      cart.length !== e && saveCart());
  }
  const t = cart.reduce((e, t) => e + t.quantity, 0),
    n = cart.reduce((e, t) => e + t.price * t.quantity, 0);
  cartCountElements.forEach((e) => {
    e &&
      (t > 0
        ? ((e.textContent = t), e.classList.remove("hidden"))
        : e.classList.add("hidden"));
  });
  const a = document.getElementById("cart-count-sidebar");
  (a && (a.textContent = t),
    cartTotalElement && (cartTotalElement.textContent = `Tk ${n}`),
    0 === cart.length
      ? cartItemsContainer &&
        (cartItemsContainer.innerHTML = `<div class="h-full flex flex-col items-center justify-center text-zinc-500 gap-4"><i data-lucide="shopping-bag" class="w-16 h-16 opacity-20"></i><p>Your cart is empty</p><button class="px-6 py-2 bg-primary text-white font-bold rounded-full text-sm hover:bg-blue-700 transition-colors cart-close">Start Shopping</button></div>`)
      : cartItemsContainer &&
        (cartItemsContainer.innerHTML = cart
          .map((item) => {
            const lastHyphenIndex = item.id.lastIndexOf("-"),
              productId =
                -1 !== lastHyphenIndex
                  ? item.id.substring(0, lastHyphenIndex)
                  : item.id,
              product = PRODUCTS.find(
                (p) => p.id.toString() === productId.toString(),
              ),
              variants = product
                ? product.variants && product.variants.length > 0
                  ? product.variants
                  : [{ name: "Default", price: product.price || 0 }]
                : [];
            return `<div class="flex gap-4 group animate-fade-in bg-zinc-900/30 p-3 rounded-2xl border border-white/20"><div class="w-16 h-16 bg-zinc-900 rounded-xl overflow-hidden flex-shrink-0 border border-zinc-800"><img src="${item.image}" class="w-full h-full object-cover" alt="${item.name}" loading="lazy" width="64" height="64"></div><div class="flex-grow"><div class="flex justify-between items-start mb-1"><h4 class="font-bold text-[13px] line-clamp-1 text-zinc-100">${item.name}</h4><button class="text-zinc-600 hover:text-red-500 transition-colors" onclick="removeFromCart('${item.id}')"><i data-lucide="x" class="w-3.5 h-3.5"></i></button></div><div class="mb-3"><select onchange="changeCartItemVariant('${item.id}', this.value)" class="bg-transparent text-[11px] text-zinc-400 font-medium focus:outline-none cursor-pointer hover:text-blue-400 transition-colors">${variants.map((v, i) => `<option value="${i}" ${item.variantIndex === i ? "selected" : ""} class="bg-zinc-900">${v.name} - Tk ${v.price}</option>`).join("")}</select></div><div class="flex items-center justify-between"><div class="flex items-center bg-zinc-950 rounded-lg border border-white/5 p-0.5"><button class="p-1 hover:text-blue-500 transition-colors" onclick="updateQuantity('${item.id}', -1)"><i data-lucide="minus" class="w-3 h-3"></i></button><span class="w-6 text-center text-[11px] font-black">${item.quantity}</span><button class="p-1 hover:text-blue-500 transition-colors" onclick="updateQuantity('${item.id}', 1)"><i data-lucide="plus" class="w-3 h-3"></i></button></div><p class="text-white font-black text-sm">Tk ${item.price * item.quantity}</p></div></div></div>`;
          })
          .join("")),
    safeCreateIcons(),
    renderCheckoutSummary());
}


window.renderCheckoutSummary = async function(...args) {
    await import('./checkout.js');
    return window.renderCheckoutSummary(...args);
};


window.handleCheckout = async function(...args) {
    await import('./checkout.js');
    return window.handleCheckout(...args);
};


// --- Auth Logic ---

window.openLogin = async function(...args) {
    await import('./account.js');
    return window.openLogin(...args);
};


window.closeLogin = async function(...args) {
    await import('./account.js');
    return window.closeLogin(...args);
};


window.toggleAuthMode = async function(...args) {
    await import('./account.js');
    return window.toggleAuthMode(...args);
};


window.handleAuth = async function(...args) {
    await import('./account.js');
    return window.handleAuth(...args);
};


window.logout = async function(...args) {
    await import('./account.js');
    return window.logout(...args);
};

function updateAuthUI() {
  const e = document.getElementById("auth-user-name"),
    t = document.getElementById("auth-user-avatar"),
    n = document.getElementById("auth-desktop-name"),
    a = document.getElementById("auth-desktop-avatar");
  if (currentUser) {
    (e && (e.textContent = currentUser.name),
      t &&
        ((t.innerHTML = `<span class="text-xs font-black text-white">${currentUser.name.charAt(0)}</span>`),
        t.classList.add("bg-white/20"),
        t.classList.remove("bg-zinc-800", "text-zinc-400")),
      n && (n.textContent = "Account"),
      a &&
        ((a.innerHTML = `<span class="text-[10px] font-bold text-white">${currentUser.name.charAt(0)}</span>`),
        a.classList.add("bg-primary"),
        a.classList.remove("bg-zinc-800", "text-zinc-400")));
    const r = document.getElementById("login-toggle-mobile");
    r && (r.onclick = openAccount);
    const i = document.getElementById("auth-toggle-desktop");
    i && (i.onclick = openAccount);
  } else {
    (e && (e.textContent = "Login"),
      t &&
        ((t.innerHTML = '<i data-lucide="user" class="w-4 h-4"></i>'),
        t.classList.remove("bg-white/20"),
        t.classList.add("bg-white/20")),
      n && (n.textContent = "Login"),
      a &&
        ((a.innerHTML = '<i data-lucide="user" class="w-4 h-4"></i>'),
        a.classList.remove("bg-primary"),
        a.classList.add("bg-zinc-800", "text-zinc-400")));
    const c = document.getElementById("login-toggle-mobile");
    c && (c.onclick = openLogin);
    const o = document.getElementById("auth-toggle-desktop");
    (o && (o.onclick = openLogin), safeCreateIcons());
  }
}

window.openAccount = async function(...args) {
    await import('./account.js');
    return window.openAccount(...args);
};


window.renderAccountOrders = async function(...args) {
    await import('./account.js');
    return window.renderAccountOrders(...args);
};


window.closeAccount = async function(...args) {
    await import('./account.js');
    return window.closeAccount(...args);
};


window.handleAccountEdit = async function(...args) {
    await import('./account.js');
    return window.handleAccountEdit(...args);
};

function openFilter() {
  const e = document.getElementById("filter-modal");
  e &&
    (e.classList.remove("hidden"),
    setTimeout(() => {
      const t = e.querySelector(".transform");
      t && t.classList.remove("translate-x-full");
    }, 10));
}
function closeFilter() {
  const e = document.getElementById("filter-modal");
  if (e) {
    const t = e.querySelector(".transform");
    (t && t.classList.add("translate-x-full"),
      setTimeout(() => {
        e.classList.add("hidden");
      }, 300));
  }
}
function resetFilters() {
  const e = document.getElementById("min-price"),
    t = document.getElementById("max-price"),
    n = document.getElementById("category-filter");
  (e && (e.value = ""),
    t && (t.value = ""),
    n && (n.value = ""),
    (filterState.minPrice = null),
    (filterState.maxPrice = null),
    (filterState.category = null),
    (currentSort = null),
    document
      .querySelectorAll(".sort-btn")
      .forEach((e) => e.classList.remove("border-primary", "bg-primary/10")),
    renderProducts(selectedCategory),
    closeFilter());
}
function applyFilters() {
  const e = document.getElementById("min-price"),
    t = document.getElementById("max-price"),
    n = document.getElementById("category-filter"),
    a = e ? e.value : "",
    r = t ? t.value : "",
    i = n ? n.value : "";
  ((filterState.minPrice = a ? parseInt(a) : null),
    (filterState.maxPrice = r ? parseInt(r) : null),
    (filterState.category = i ? i : null),
    renderProducts(selectedCategory),
    closeFilter());
}

window.showCheckout = async function(...args) {
    await import('./checkout.js');
    return window.showCheckout(...args);
};

function showHome() {
  (window.history.pushState({}, "", "/"), handleRouting());
}
function scrollToProducts() {
  const e = document.getElementById("products");
  e && e.scrollIntoView({ behavior: "smooth" });
}

window.openCart = async function(...args) {
    await import('./cart.js');
    return window.openCart(...args);
};


window.closeCart = async function(...args) {
    await import('./cart.js');
    return window.closeCart(...args);
};

function openMenu() {
  const e = document.getElementById("mobile-menu");
  e &&
    (e.classList.remove("hidden"),
    setTimeout(() => {
      const t = e.querySelector(".transform");
      t && t.classList.remove("-translate-x-full");
    }, 10));
}
function closeMenu() {
  const e = document.getElementById("mobile-menu");
  if (e) {
    const t = e.querySelector(".transform");
    (t && t.classList.add("-translate-x-full"),
      setTimeout(() => {
        e.classList.add("hidden");
      }, 300));
  }
}
function openSearch() {
  const e = document.getElementById("search-overlay");
  if (e) {
    e.classList.remove("hidden");
    const t = document.getElementById("search-input");
    (t && ((t.value = ""), t.focus()), handleSearch(""));
  }
}
function closeSearch() {
  const e = document.getElementById("search-overlay");
  e && e.classList.add("hidden");
}
function handleSearch(e) {
  const t = document.getElementById("search-results");
  if (t) {
    if (!e)
      return void (t.innerHTML =
        '<p class="text-zinc-500 text-sm italic col-span-2 text-center py-8">Start typing to search...</p>');
    const n = PRODUCTS.filter(
      (t) =>
        t.name.toLowerCase().includes(e.toLowerCase()) ||
        (t.description &&
          t.description.toLowerCase().includes(e.toLowerCase())),
    ).slice(0, 4);
    if (0 === n.length)
      return void (t.innerHTML =
        '<p class="text-zinc-500 text-sm italic col-span-2 text-center py-8">No results found for "' +
        e +
        '"</p>');
    ((t.innerHTML = n
      .map(
        (e) =>
          `<a href="/product/${e.slug || e.id}" class="flex items-center gap-4 p-4 bg-zinc-900 border border-zinc-800 rounded-2xl hover:border-primary transition-all group" onclick="closeSearch(); incrementViewCount('${e.id}')"><img src="${e.image}" class="w-16 h-16 object-cover rounded-xl" alt="${e.name}"><div class="flex-1 min-w-0"><p class="text-xs text-primary font-bold uppercase tracking-widest mb-1">${e.category}</p><p class="text-sm font-bold truncate group-hover:text-primary transition-colors">${e.name}</p><p class="text-[10px] font-black text-white mt-1 uppercase tracking-widest">Tk ${e.price}</p></div><i data-lucide="arrow-right" class="w-4 h-4 text-zinc-500 group-hover:translate-x-1 transition-transform"></i></a>`,
      )
      .join("")),
      window.lucide && lucide.createIcons());
  }
}
function openStatus() {
  renderOrders();
  const e = document.getElementById("status-modal");
  e && e.classList.remove("hidden");
}
function closeStatus() {
  const e = document.getElementById("status-modal");
  e && e.classList.add("hidden");
}
function renderOrders() {
  if (orderListContainer) {
    if (0 === orders.length)
      return void (
        orderListContainer &&
        (orderListContainer.innerHTML =
          '<p class="text-center text-zinc-500 py-10">No orders found.</p>')
      );
    ((orderListContainer.innerHTML = orders
      .map(
        (e) =>
          `<div class="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl"><div class="flex justify-between items-start mb-4"><div><p class="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">Order #${e.id}</p><p class="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">${e.date}</p></div><span class="px-3 py-1 bg-emerald-900/30 text-emerald-400 text-[8px] font-bold uppercase tracking-widest rounded-full border border-emerald-900/50">Confirmed</span></div><div class="space-y-2 mb-4">${e.items.map((e) => `<p class="text-xs text-zinc-400">${e.name} x${e.quantity}</p>`).join("")}</div><div class="flex justify-between items-end"><div>${e.tip > 0 ? `<p class="text-[10px] text-zinc-500 mb-1">Includes Tk ${e.tip} tip</p>` : ""}<p class="text-lg font-black">Total: Tk ${e.total}</p></div></div></div>`,
      )
      .join("")),
      safeCreateIcons());
  }
}
function setupEventListeners() {
  (window.addEventListener("scroll", () => {
    const e = document.getElementById("main-header");
    e &&
      (window.scrollY > 20
        ? (e.classList.add(
            "bg-black/95",
            "backdrop-blur-md",
            "py-3",
            "border-b",
            "border-zinc-800",
            "shadow-2xl",
          ),
          e.classList.remove("py-4", "border-zinc-900"))
        : (e.classList.remove(
            "bg-black/95",
            "backdrop-blur-md",
            "py-3",
            "border-b",
            "border-zinc-800",
            "shadow-2xl",
          ),
          e.classList.add("py-4", "border-zinc-900")));
  }),
    safeSetClick("menu-toggle", openMenu),
    document
      .querySelectorAll(".menu-close")
      .forEach((e) => (e.onclick = closeMenu)),
    safeSetClick("search-toggle-mobile", openSearch),
    safeSetClick("search-close", closeSearch),
    document.getElementById("search-input") &&
      (document.getElementById("search-input").oninput = (e) =>
        handleSearch(e.target.value)),
    safeSetClick("cart-toggle", openCart),
    document
      .querySelectorAll(".cart-close")
      .forEach((e) => (e.onclick = closeCart)),
    safeSetClick("status-toggle-mobile", openStatus),
    document
      .querySelectorAll(".status-close")
      .forEach((e) => (e.onclick = closeStatus)),
    safeSetClick("login-toggle", openLogin),
    safeSetClick("login-toggle-mobile", openLogin),
    document
      .querySelectorAll(".login-close")
      .forEach((e) => (e.onclick = closeLogin)),
    safeSetClick("auth-switch-btn", toggleAuthMode),
    safeSetSubmit("auth-form", handleAuth),
    safeSetClick("filter-toggle", openFilter),
    document
      .querySelectorAll(".filter-close")
      .forEach((e) => (e.onclick = closeFilter)),
    safeSetClick("apply-filters", applyFilters),
    safeSetClick("reset-filters", resetFilters),
    document.querySelectorAll(".sort-btn").forEach((e) => {
      e.onclick = () => {
        ((currentSort = e.getAttribute("data-sort")),
          document
            .querySelectorAll(".sort-btn")
            .forEach((e) =>
              e.classList.remove("border-primary", "bg-primary/10"),
            ),
          e.classList.add("border-primary", "bg-primary/10"));
      };
    }),
    safeSetClick("prev-slide", prevSlide),
    safeSetClick("logout-btn", () => {
      (logout(), closeAccount());
    }),
    document
      .querySelectorAll(".account-close")
      .forEach((e) => (e.onclick = closeAccount)),
    safeSetSubmit("account-edit-form", handleAccountEdit),
    safeSetClick("go-to-checkout", showCheckout),
    safeSetClick("back-to-home", showHome),
    safeSetSubmit("checkout-form", handleCheckout));
  const e = document.getElementById("back-to-top");
  e &&
    (window.addEventListener("scroll", () => {
      window.scrollY > 500
        ? e.classList.remove(
            "opacity-0",
            "translate-y-10",
            "pointer-events-none",
          )
        : e.classList.add("opacity-0", "translate-y-10", "pointer-events-none");
    }),
    e.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }));
}
document.addEventListener(
  "blur",
  function (e) {
    if (e.target && "customer-contact" === e.target.id) {
      const t = e.target.value.trim();
      t &&
        "undefined" != typeof fbq &&
        (fbq("init", "338839607484397257", { ph: t }),
        fbq("track", "AddPaymentInfo"),
        localStorage.setItem(
          "checkout_abandoned_candidate",
          JSON.stringify({
            time: Date.now(),
            contact: t,
            cart: "undefined" != typeof cart ? cart : [],
            total:
              "undefined" != typeof cart
                ? cart.reduce((e, t) => e + t.price * t.quantity, 0)
                : 0,
          }),
        ));
    }
  },
  !0,
);
function checkAbandonedCheckouts() {
  try {
    const e = localStorage.getItem("checkout_abandoned_candidate");
    if (e) {
      const t = JSON.parse(e);
      Date.now() - t.time > 18e5 &&
        (fireAbandonedCheckout(t),
        localStorage.removeItem("checkout_abandoned_candidate"));
    }
  } catch (n) {}
}
async function fireAbandonedCheckout(e) {
  if (!window.orderPlacedSuccessfully)
    try {
      let t = e.contact;
      const n = {
        date: new Date(e.time).toISOString(),
        abandoned_at: new Date().toISOString(),
        items: e.cart.map((e) => ({
          id: e.id,
          name: e.name,
          quantity: e.quantity,
          price: e.price,
        })),
        total: e.total,
        status: "Abandoned",
        paymentMethod: "Not Selected",
        customer: { name: "Abandoned", phone: t },
      };
      (await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(n),
      }),
        "undefined" != typeof fbq &&
          fbq("trackCustom", "AbandonedCheckout", { ph: t || void 0 }));
    } catch (a) {
      console.warn(a);
    }
}
(checkAbandonedCheckouts(), setInterval(checkAbandonedCheckouts, 6e4));
