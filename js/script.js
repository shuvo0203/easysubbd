// EasySub - Static Website Script

// --- Mock Data ---
const DEFAULT_SLIDER_POSTERS = [
    {
        id: 1,
        url: "https://picsum.photos/seed/chatgpt/1200/600",
        title: "ChatGPT Plus Access",
        subtitle: "Unlock GPT-4 Power",
        tag: "TRENDING"
    },
    {
        id: 2,
        url: "https://picsum.photos/seed/netflixhero/1200/600",
        title: "Netflix Premium 4K",
        subtitle: "Watch Anywhere, Anytime",
        tag: "BEST SELLER"
    }
];

let SLIDER_POSTERS = JSON.parse(localStorage.getItem('slider')) || DEFAULT_SLIDER_POSTERS;

const DEFAULT_PRODUCTS = [
    {
        id: 1,
        name: "Nord Vpn (Copy)",
        description: "Secure & Private VPN Service",
        price: 150,
        oldPrice: 350,
        image: "https://picsum.photos/seed/nordvpn/400/400",
        category: "Premium Apps",
        badge: "Sale"
    },
    {
        id: 2,
        name: "Express Vpn (Copy)",
        description: "High Speed VPN Service",
        price: 250,
        oldPrice: 450,
        image: "https://picsum.photos/seed/expressvpn/400/400",
        category: "Premium Apps",
        badge: "Sale"
    },
    {
        id: 3,
        name: "Surfshark Vpn (Copy)",
        description: "Unlimited Devices VPN",
        price: 200,
        oldPrice: 400,
        image: "https://picsum.photos/seed/surfshark/400/400",
        category: "Premium Apps",
        badge: "Sale"
    },
    {
        id: 4,
        name: "CyberGhost Vpn (Copy)",
        description: "Privacy Focused VPN",
        price: 180,
        oldPrice: 380,
        image: "https://picsum.photos/seed/cyberghost/400/400",
        category: "Premium Apps",
        badge: "Sale"
    },
    {
        id: 5,
        name: "Netflix Premium (1 Month)",
        description: "4K UHD + 4 Screens",
        price: 350,
        oldPrice: 500,
        image: "https://picsum.photos/seed/netflix/400/400",
        category: "Streaming Services",
        badge: "Sale"
    },
    {
        id: 6,
        name: "Spotify Premium (1 Year)",
        description: "Ad-free Music + Offline",
        price: 1200,
        oldPrice: 1500,
        image: "https://picsum.photos/seed/spotify/400/400",
        category: "Streaming Services",
        badge: "Sale"
    }
];

const DEFAULT_CATEGORIES = [
    { name: "Streaming Services", icon: "🎬" },
    { name: "Educational Tools", icon: "📚" },
    { name: "Premium Apps", icon: "🚀" },
    { name: "Gaming", icon: "🎮" }
];

let PRODUCTS = JSON.parse(localStorage.getItem('products')) || DEFAULT_PRODUCTS;
let CATEGORIES = JSON.parse(localStorage.getItem('categories')) || DEFAULT_CATEGORIES;
let IS_DATA_LOADED = false;

const FAQS = [
    {
        question: "আমাদের সার্ভিস কী?",
        answer: "আমরা বাংলাদেশের একটি নির্ভরযোগ্য ডিজিটাল সাবস্কিপশন সার্ভিস প্ল্যাটফর্ম, যেখানে আপনি খুব সহজেই নেটফ্লিক্স, স্পটিফাই, ক্যানভাসহ বিভিন্ন প্রিমিয়াম অ্যাপের সাবস্কিপশন সাশ্রয়ী মূল্যে কিনতে পারেন।"
    },
    {
        question: "কীভাবে সাবস্কিপশন অর্ডার করতে পারি?",
        answer: "আমাদের ওয়েবসাইট থেকে আপনার পছন্দের প্রোডাক্টটি সিলেক্ট করুন, 'Add to Cart' বাটনে ক্লিক করুন এবং চেকআউট পেজে গিয়ে আপনার প্রয়োজনীয় তথ্য দিয়ে অর্ডার সম্পন্ন করুন।"
    },
    {
        question: "পেমেন্টের জন্য কোন কোন উপায় ব্যবহার করা যায়?",
        answer: "আমরা বিকাশ, নগদ, রকেট এবং যেকোনো লোকাল ব্যাংক কার্ডের মাধ্যমে পেমেন্ট গ্রহণ করি।"
    },
    {
        question: "সাবস্কিপশন কাজ না করলে কী করতে হবে?",
        answer: "যদি আপনার সাবস্কিপশনে কোনো সমস্যা হয়, তবে আমাদের হোয়াটসঅ্যাপে যোগাযোগ করুন। আমাদের সাপোর্ট টিম দ্রুত আপনার সমস্যার সমাধান করে দিবে।"
    },
    {
        question: "অর্ডার করার পরে সাবস্কিপশন কখন পাবো?",
        answer: "অর্ডার করার সাধারণত ৫ থেকে ৩০ মিনিটের মধ্যে আপনি আপনার ইমেইল অথবা হোয়াটসঅ্যাপে সাবস্কিপশন ডিটেইলস পেয়ে যাবেন।"
    }
];

let cart = [];
try { cart = JSON.parse(localStorage.getItem('cart')) || []; } catch(e) { console.warn('Corrupt cart data'); }
let orders = [];
try { orders = JSON.parse(localStorage.getItem('orders')) || []; } catch(e) { console.warn('Corrupt orders data'); }
let users = [];
try { users = JSON.parse(localStorage.getItem('easysub_users')) || []; } catch(e) { console.warn('Corrupt users data'); }
let currentUser = null;
try { currentUser = JSON.parse(localStorage.getItem('easysub_current_user')) || null; } catch(e) { console.warn('Corrupt user data'); }
let currentSlide = 0;
let selectedCategory = null;
let selectedPaymentMethod = 'bkash';
let currentTip = 0;
let selectedTipType = 'fixed';
let selectedTipValue = 0;
let currentSort = null;
let filterState = { minPrice: null, maxPrice: null, category: null };
let sliderInterval;
let isSignUp = false;

// --- DOM Elements ---
let heroSlider, sliderDots, productGrid, topPicksGrid, faqContainer, cartItemsContainer, cartCountElements, cartTotalElement, checkoutItemsContainer, checkoutTotalElement, orderListContainer;

async function reportSystemError(title, detail = '', metadata = {}) {
    try {
        await fetch('/api/logs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'customer_error',
                title,
                message: title,
                detail,
                metadata: {
                    ...metadata,
                    url: window.location.href,
                    timestamp: new Date().toISOString()
                }
            })
        });
    } catch (e) {
        console.warn('Logging failed:', e);
    }
}

// Intercept fetch for global API error monitoring
(function() {
    const originalFetch = window.fetch;
    window.fetch = async function(...args) {
        const response = await originalFetch(...args);
        const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url ? args[0].url : String(args[0]));
        if (url.includes('/api/') && !response.ok && !url.includes('/api/logs')) {
            const status = response.status;
            if (typeof reportSystemError === 'function') {
                reportSystemError(`API Error: ${status}`, `Endpoint: ${url}`, { status, url });
            }
        }
        return response;
    };
})();

// Global Error Handler
window.addEventListener('error', (event) => {
    reportSystemError('Browser Runtime Error', event.message, { stack: event.error?.stack });
});

window.addEventListener('unhandledrejection', (event) => {
    reportSystemError('Unhandled Promise Rejection', event.reason?.message || String(event.reason));
});

// --- Initialization ---
document.addEventListener('DOMContentLoaded', initApp);

let HOME_HTML = '';

async function initApp() {
    try {
        const mainView = document.getElementById('main-view');
        if (mainView && !HOME_HTML) HOME_HTML = mainView.innerHTML;

        // Initialize DOM Elements
        heroSlider = document.getElementById('hero-slider');
        productGrid = document.getElementById('product-grid');
        topPicksGrid = document.getElementById('top-picks-grid');
        faqContainer = document.getElementById('faq-container');
        cartItemsContainer = document.getElementById('cart-items');
        cartCountElements = [document.getElementById('cart-count'), document.getElementById('cart-count-sidebar')];
        cartTotalElement = document.getElementById('cart-total');
        checkoutItemsContainer = document.getElementById('checkout-items');
        checkoutTotalElement = document.getElementById('checkout-total');
        orderListContainer = document.getElementById('order-list');

        await initData();
        
        try {
            checkAppVersion();
        } catch (vErr) {
            console.warn('Version check error:', vErr);
        }

        handleRouting();
        window.addEventListener('popstate', handleRouting);

        safeCreateIcons();
        renderSlider();
        renderFAQs();
        updateCartUI();
        updateAuthUI();
        renderCheckoutSummary();
        setupEventListeners();
        setupNewsletter();
    } catch (e) {
        console.error('Critical initialization error:', e);
        // Fallback: try to at least render what we can
        handleRouting();
    }
}

function setupNewsletter() {
    const btn = document.getElementById('newsletter-btn');
    const input = document.getElementById('newsletter-email');
    if (!btn || !input) return;

    btn.addEventListener('click', async () => {
        const phone = input.value.trim();
        if (!phone) {
            showToast('Please enter your WhatsApp Number', 'error');
            return;
        }

        try {
            const newUser = { 
                name: 'Newsletter', 
                phone: phone, 
                password: 'newsletter_user_' + Math.random().toString(36).substr(2, 5) 
            };
            
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            });

            if (res.ok) {
                showToast('Subscribed successfully!');
                input.value = '';
            } else {
                const err = await res.json();
                showToast(err.error || 'Subscription failed', 'error');
            }
        } catch (e) {
            console.error('Newsletter error:', e);
            showToast('Something went wrong', 'error');
        }
    });
}

async function initData() {
    // Load from localStorage immediately
    const savedSlider = JSON.parse(localStorage.getItem('slider'));
    if (savedSlider && savedSlider.length > 0) {
        SLIDER_POSTERS = savedSlider;
        renderSlider(); // Render immediately
    }

    const fetchItem = async (url) => {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
            
            const res = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), {
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return await res.json();
        } catch (e) {
            console.warn(`Fetch failed for ${url}:`, e.message);
            return null;
        }
    };

    try {
        const [products, categories, slider] = await Promise.all([
            fetchItem('/api/products'),
            fetchItem('/api/categories'),
            fetchItem('/api/slider')
        ]);

        if (products && Array.isArray(products)) {
            PRODUCTS = products;
            localStorage.setItem('products', JSON.stringify(PRODUCTS));
            renderProducts();
        }


        if (slider && Array.isArray(slider)) {
            SLIDER_POSTERS = slider;
            localStorage.setItem('slider', JSON.stringify(SLIDER_POSTERS));
            renderSlider();
        }
        
        // Fetch orders ONLY if user is logged in
        if (currentUser && currentUser.phone) {
            const userOrders = await fetchItem(`/api/orders?phone=${encodeURIComponent(currentUser.phone)}`);
            if (userOrders && Array.isArray(userOrders)) {
                orders = userOrders;
                localStorage.setItem('orders', JSON.stringify(orders));
            }
        } else {
            // Keep local orders if any
            orders = JSON.parse(localStorage.getItem('orders')) || [];
        }

    } catch (e) {
        console.warn('API sync failed, using local storage:', e);
    }

    IS_DATA_LOADED = true;
    document.dispatchEvent(new CustomEvent('dataLoaded', { detail: { products: PRODUCTS } }));

    if (PRODUCTS.length === 0) {
        const savedProducts = JSON.parse(localStorage.getItem('products'));
        if (savedProducts && savedProducts.length > 0) PRODUCTS = savedProducts;
        else PRODUCTS = DEFAULT_PRODUCTS;
    }

    if (CATEGORIES.length === 0) {
        const savedCategories = JSON.parse(localStorage.getItem('categories'));
        if (savedCategories && savedCategories.length > 0) CATEGORIES = savedCategories;
        else CATEGORIES = DEFAULT_CATEGORIES;
    }
    
    // Only render if not already rendered
    if (SLIDER_POSTERS.length === 0 || (SLIDER_POSTERS.length === 2 && SLIDER_POSTERS[0].id === 1 && SLIDER_POSTERS[0].url.includes('picsum'))) {
        // This case handles if nothing was in localStorage or server
        SLIDER_POSTERS = [];
        renderSlider();
    }

    renderProducts();

    // Poll for slider updates every 60 seconds (optimized from 10s)
    setInterval(async () => {
        try {
            const sliderRes = await fetch('/api/slider?t=' + Date.now());
            if (sliderRes.ok) {
                const data = await sliderRes.json();
                if (Array.isArray(data) && JSON.stringify(data) !== JSON.stringify(SLIDER_POSTERS)) {
                    SLIDER_POSTERS = data;
                    localStorage.setItem('slider', JSON.stringify(SLIDER_POSTERS));
                    renderSlider();
                }
            }
        } catch (e) {
            // Silently fail on polling errors to avoid console spam during server restarts
        }
    }, 60000);
}

function safeCreateIcons() {
    if (window.lucide) {
        lucide.createIcons();
    }
}

function safeSetClick(id, fn) {
    const el = document.getElementById(id);
    if (el) el.onclick = fn;
}

function safeSetSubmit(id, fn) {
    const el = document.getElementById(id);
    if (el) el.onsubmit = fn;
}

function safeSetInput(id, fn) {
    const el = document.getElementById(id);
    if (el) el.oninput = fn;
}

// --- Category Logic ---
function renderCategories() {
    // Categories removed
}

// --- Slider Logic ---
const SLIDER_DURATION = 8000; // 8 seconds

function renderSlider() {
    if (!heroSlider) return;
    if (SLIDER_POSTERS.length === 0) {
        heroSlider.innerHTML = '';
        return;
    }

    heroSlider.innerHTML = SLIDER_POSTERS.map((slide, index) => `
        <div class="slide slider-item absolute inset-0 transition-all duration-1000 ease-in-out ${index === 0 ? 'active opacity-100' : 'opacity-0'}" data-index="${index}">
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10"></div>
            <img src="${slide.url}" class="w-full h-full object-cover" alt="Slide ${index + 1}" ${index === 0 ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async">
        </div>
    `).join('');

    renderSliderDots();
    startSliderAutoPlay();
}

function renderSliderDots() {
    const dotsContainer = document.getElementById('slider-dots');
    if (!dotsContainer) return;
    
    dotsContainer.innerHTML = SLIDER_POSTERS.map((_, index) => `
        <button class="w-2 h-2 rounded-full transition-all duration-500 ${index === 0 ? 'bg-blue-600 w-8 opacity-100' : 'bg-white/20 opacity-50 hover:opacity-100'}" 
                onclick="goToSlide(${index})" data-index="${index}"></button>
    `).join('');
}

function updateSlider() {
    if (!heroSlider) return;
    const slides = heroSlider.querySelectorAll('.slider-item');
    const dots = document.querySelectorAll('#slider-dots button');
    
    slides.forEach((slide, index) => {
        if (index === currentSlide) {
            slide.classList.add('active', 'opacity-100');
            slide.classList.remove('opacity-0');
        } else {
            slide.classList.remove('active', 'opacity-100');
            slide.classList.add('opacity-0');
        }
    });

    dots.forEach((dot, index) => {
        if (index === currentSlide) {
            dot.classList.add('bg-blue-600', 'w-8', 'opacity-100');
            dot.classList.remove('bg-white/20', 'opacity-50');
        } else {
            dot.classList.remove('bg-blue-600', 'w-8', 'opacity-100');
            dot.classList.add('bg-white/20', 'opacity-50');
        }
    });
}

window.nextSlide = function() {
    currentSlide = (currentSlide + 1) % SLIDER_POSTERS.length;
    updateSlider();
}

window.goToSlide = function(index) {
    currentSlide = index;
    updateSlider();
    startSliderAutoPlay();
}

window.prevSlide = function() {
    currentSlide = (currentSlide - 1 + SLIDER_POSTERS.length) % SLIDER_POSTERS.length;
    updateSlider();
}

function startSliderAutoPlay() {
    if (sliderInterval) clearInterval(sliderInterval);
    sliderInterval = setInterval(() => {
        nextSlide();
    }, 5000);
}

// --- Routing Logic ---
function renderCheckoutPage() {
    const mainView = document.getElementById('main-view');
    if (!mainView) return;

    if (cart.length === 0) {
        window.history.pushState({}, '', '/');
        handleRouting();
        showToast('আপনার কার্ট খালি!', 'error');
        return;
    }

    mainView.innerHTML = `
        <div id="checkout-view" class="py-10 md:py-20 container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl animate-fade-in">
            <a href="/" onclick="event.preventDefault(); window.history.pushState({}, '', '/'); handleRouting();" class="flex items-center gap-2 text-zinc-400 hover:text-primary transition-colors mb-8 uppercase text-[10px] font-bold tracking-widest">
                <i data-lucide="chevron-left" class="w-4 h-4"></i> Back to Shopping
            </a>
            
            <h2 class="text-3xl md:text-4xl font-black tracking-tighter mb-8 md:mb-12">অর্ডার সম্পন্ন করুন</h2>
            
            <div class="max-w-2xl mx-auto">
                <form id="checkout-form" class="space-y-6 md:space-y-8">
                    <!-- ১. Customer Information (সবার আগে) -->
                    <div class="bg-zinc-900/50 border border-white/5 rounded-3xl p-6 md:p-8 space-y-6">
                        <h3 class="text-xl font-bold flex items-center gap-2 mb-2">
                            <i data-lucide="user" class="w-5 h-5 text-primary"></i> কাস্টমার ইনফরমেশন
                        </h3>
                        <div class="pb-6 border-b border-zinc-800">
                            <label class="flex items-start gap-4 cursor-pointer group">
                                <div class="relative flex items-center justify-center mt-1">
                                    <input type="checkbox" id="create-account-checkbox" class="peer appearance-none w-5 h-5 border-2 border-zinc-600 rounded bg-transparent checked:bg-primary checked:border-primary transition-all">
                                    <i data-lucide="check" class="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity"></i>
                                </div>
                                <div>
                                    <p class="font-bold text-zinc-200 group-hover:text-white transition-colors">Create an account and get 10% Discount!</p>
                                    <p class="text-xs text-emerald-500 font-medium mt-1">অ্যাকাউন্ট খোলা এবং চেকআউট দুটোই একসাথে হয়ে যাচ্ছে এবং ১০% ডিসকাউন্টও পাচ্ছেন।</p>
                                </div>
                            </label>
                        </div>
                        <div class="space-y-4">
                            <label class="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">পুরো নাম</label>
                            <input type="text" id="customer-name" required class="w-full bg-black/50 border border-zinc-800 rounded-2xl p-4 focus:outline-none focus:border-primary transition-colors" placeholder="আপনার নাম লিখুন">
                        </div>
                        <div class="space-y-4">
                            <label class="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">WhatsApp নম্বর অথবা ইমেইল</label>
                            <input type="text" id="customer-contact" required class="w-full bg-black/50 border border-zinc-800 rounded-2xl p-4 focus:outline-none focus:border-primary transition-colors" placeholder="017XXXXXXXX অথবা ইমেইল">
                        </div>
                        <div id="account-password-field" class="hidden space-y-4">
                            <label class="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">পাসওয়ার্ড সেট করুন</label>
                            <input type="password" id="account-password" class="w-full bg-black/50 border border-zinc-800 rounded-2xl p-4 focus:outline-none focus:border-primary transition-colors" placeholder="Choose a password">
                        </div>
                    </div>

                    <!-- ২. Order Summary (তারপর) -->
                    <div class="bg-zinc-900 border border-white/10 rounded-3xl p-6 md:p-8">
                        <h3 class="text-xl font-bold mb-6 flex items-center gap-2">
                            <i data-lucide="shopping-bag" class="w-5 h-5 text-primary"></i> Order Summary
                        </h3>
                        <div id="checkout-items" class="space-y-4 mb-6"></div>
                        
                        <!-- Show Your Support tip section -->
                        <div class="py-6 border-t border-zinc-800">
                             <div class="flex items-center justify-between mb-4">
                                <label class="flex items-center gap-4 cursor-pointer group">
                                    <div class="relative flex items-center justify-center">
                                        <input type="checkbox" id="tip-reveal-checkbox" class="peer appearance-none w-5 h-5 border-2 border-zinc-600 rounded bg-transparent checked:bg-primary checked:border-primary transition-all">
                                        <i data-lucide="heart" class="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity"></i>
                                    </div>
                                    <p class="text-sm font-bold text-zinc-200 flex items-center gap-2 group-hover:text-primary transition-colors">
                                       🤝 Show Your Support
                                    </p>
                                </label>
                             </div>
                             
                             <div id="tip-selector-container" class="space-y-4 hidden animate-scale-in">
                                <p class="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Select an option</p>
                                <!-- Percentage Options -->
                                <div class="grid grid-cols-3 gap-2">
                                   <button type="button" class="tip-option-btn p-3 bg-zinc-800 border border-zinc-700 rounded-xl text-center hover:border-primary transition-all group" data-tip-type="percent" data-tip-value="10">
                                       <p class="text-xs font-black text-zinc-100 group-hover:text-primary transition-colors">10%</p>
                                       <p class="text-[9px] text-zinc-500 font-bold uppercase tracking-widest tip-calc-10">Tk 0</p>
                                   </button>
                                   <button type="button" class="tip-option-btn p-3 bg-zinc-800 border border-zinc-700 rounded-xl text-center hover:border-primary transition-all group" data-tip-type="percent" data-tip-value="15">
                                       <p class="text-xs font-black text-zinc-100 group-hover:text-primary transition-colors">15%</p>
                                       <p class="text-[9px] text-zinc-500 font-bold uppercase tracking-widest tip-calc-15">Tk 0</p>
                                   </button>
                                   <button type="button" class="tip-option-btn p-3 bg-zinc-800 border border-zinc-700 rounded-xl text-center hover:border-primary transition-all group" data-tip-type="percent" data-tip-value="20">
                                       <p class="text-xs font-black text-zinc-100 group-hover:text-primary transition-colors">20%</p>
                                       <p class="text-[9px] text-zinc-500 font-bold uppercase tracking-widest tip-calc-20">Tk 0</p>
                                   </button>
                                </div>

                                <!-- Fixed Amount Options -->
                                <div class="grid grid-cols-4 gap-2">
                                   <button type="button" class="tip-option-btn p-2 bg-zinc-800 border border-zinc-700 rounded-lg text-center hover:border-primary transition-all text-[10px] font-bold" data-tip-type="fixed" data-tip-value="20">Tk 20</button>
                                   <button type="button" class="tip-option-btn p-2 bg-zinc-800 border border-zinc-700 rounded-lg text-center hover:border-primary transition-all text-[10px] font-bold" data-tip-type="fixed" data-tip-value="50">Tk 50</button>
                                   <button type="button" class="tip-option-btn p-2 bg-zinc-800 border border-zinc-700 rounded-lg text-center hover:border-primary transition-all text-[10px] font-bold" data-tip-type="fixed" data-tip-value="100">Tk 100</button>
                                   <button type="button" class="tip-option-btn p-2 bg-zinc-800 border border-zinc-700 rounded-lg text-center hover:border-primary transition-all text-[10px] font-bold" data-tip-type="fixed" data-tip-value="200">Tk 200</button>
                                </div>

                                <!-- Custom Amount -->
                                <div class="relative">
                                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 text-xs font-black">Tk</span>
                                    <input type="number" id="custom-tip-input" class="w-full bg-black/50 border border-zinc-800 rounded-xl p-3 pl-10 focus:outline-none focus:border-primary transition-colors text-xs font-bold" placeholder="কাস্টম অ্যামাউন্ট লিখুন">
                                </div>
                             </div>
                        </div>

                        <div class="space-y-3 pt-6 border-t border-zinc-800">
                            <div class="flex justify-between items-center text-sm">
                                <span class="text-zinc-500 uppercase text-[10px] font-bold tracking-widest">Subtotal</span>
                                <span id="checkout-subtotal" class="font-bold text-zinc-300">Tk 0</span>
                            </div>
                            <div id="discount-row" class="hidden flex justify-between items-center text-sm text-emerald-500">
                                <span class="uppercase text-[10px] font-bold tracking-widest">Discount (10%)</span>
                                <span id="checkout-discount" class="font-bold">- Tk 0</span>
                            </div>
                            <div id="tip-row" class="hidden flex justify-between items-center text-sm text-primary">
                                <span class="uppercase text-[10px] font-bold tracking-widest">Support Tip</span>
                                <span id="checkout-tip" class="font-bold">Tk 0</span>
                            </div>
                            <div class="flex justify-between items-center pt-2">
                                <span class="text-zinc-400 uppercase text-[10px] font-bold tracking-widest">Total Amount</span>
                                <span id="checkout-total" class="text-2xl font-black text-primary">Tk 0</span>
                            </div>
                        </div>
                    </div>

                    <!-- ৩. Payment Method (সবার শেষে) -->
                    <div class="bg-zinc-900 border border-white/10 rounded-3xl p-6 md:p-8 space-y-6">
                        <h3 class="text-xl font-bold flex items-center gap-2">
                            <i data-lucide="credit-card" class="w-5 h-5 text-primary"></i> পেমেন্ট মেথড ও তথ্য
                        </h3>
                        
                        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div class="payment-method p-4 bg-black/30 border border-zinc-800 rounded-2xl cursor-pointer hover:border-primary transition-all flex items-center gap-3" data-method="bkash">
                                <div class="w-4 h-4 rounded-full border-2 border-zinc-700 flex items-center justify-center"><div class="radio-dot w-2 h-2 rounded-full bg-primary hidden"></div></div>
                                <span class="font-bold text-sm">bKash</span>
                            </div>
                            <div class="payment-method p-4 bg-black/30 border border-zinc-800 rounded-2xl cursor-pointer hover:border-primary transition-all flex items-center gap-3" data-method="nagad">
                                <div class="w-4 h-4 rounded-full border-2 border-zinc-700 flex items-center justify-center"><div class="radio-dot w-2 h-2 rounded-full bg-primary hidden"></div></div>
                                <span class="font-bold text-sm">Nagad</span>
                            </div>
                            <div class="payment-method p-4 bg-black/30 border border-zinc-800 rounded-2xl cursor-pointer hover:border-primary transition-all flex items-center gap-3" data-method="rocket">
                                <div class="w-4 h-4 rounded-full border-2 border-zinc-700 flex items-center justify-center"><div class="radio-dot w-2 h-2 rounded-full bg-primary hidden"></div></div>
                                <span class="font-bold text-sm">Rocket</span>
                            </div>
                            <div class="payment-method p-4 bg-black/30 border border-zinc-800 rounded-2xl cursor-pointer hover:border-primary transition-all flex items-center gap-3" data-method="whatsapp">
                                <div class="w-4 h-4 rounded-full border-2 border-zinc-700 flex items-center justify-center"><div class="radio-dot w-2 h-2 rounded-full bg-primary hidden"></div></div>
                                <span class="font-bold text-sm">WhatsApp</span>
                            </div>
                        </div>

                        <div id="payment-details-container" class="hidden animate-fade-in space-y-6 pt-6 border-t border-zinc-800">
                            <div id="payment-instructions" class="space-y-4"></div>
                            
                            <div id="last-4-digits-container" class="space-y-3">
                                <label class="block text-[10px] font-bold uppercase tracking-widest text-zinc-500">পেমেন্ট ভেরিফিকেশন</label>
                                <div class="relative">
                                    <i data-lucide="hash" class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500"></i>
                                    <input type="text" inputmode="numeric" pattern="\d*" maxlength="4" oninput="this.value=this.value.replace(/[^0-9]/g,'')" id="last-4-digits" class="w-full bg-black/50 border border-zinc-800 rounded-xl p-3 pl-12 focus:outline-none focus:border-primary transition-colors font-bold" placeholder="লেনদেনের শেষ ৪টি ডিজিট লিখুন">
                                </div>
                            </div>
                        </div>
                    </div>

                    <button type="submit" id="checkout-submit-btn" class="w-full py-5 bg-primary text-white font-black uppercase tracking-widest rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-primary/20 group">
                        <span id="submit-btn-text" class="flex items-center justify-center gap-2">
                             অর্ডার সম্পন্ন করুন <i data-lucide="arrow-right" class="w-5 h-5 group-hover:translate-x-1 transition-transform"></i>
                        </span>
                    </button>
                </form>
            </div>
        </div>
    `;

    // Re-initialize elements
    checkoutItemsContainer = document.getElementById('checkout-items');
    checkoutTotalElement = document.getElementById('checkout-total');
    currentTip = 0;

    // PRE-FILL if logged in
    if (currentUser) {
        const nameEl = document.getElementById('customer-name');
        const contactEl = document.getElementById('customer-contact');
        if (nameEl) nameEl.value = currentUser.name || '';
        if (contactEl) contactEl.value = currentUser.phone || '';
        
        // Hide create account options if already logged in
        const createAccSection = document.querySelector('#create-account-checkbox')?.closest('.pb-6');
        if (createAccSection) createAccSection.classList.add('hidden');
    }

    renderCheckoutSummary();
    setupCheckoutListeners();
    safeCreateIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.title = "Checkout | EasySub";
}

function setupCheckoutListeners() {
    safeSetSubmit('checkout-form', handleCheckout);

    // Tip reveal logic
    const tipRevealCheckbox = document.getElementById('tip-reveal-checkbox');
    const tipSelectorContainer = document.getElementById('tip-selector-container');
    if (tipRevealCheckbox && tipSelectorContainer) {
        tipRevealCheckbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                tipSelectorContainer.classList.remove('hidden');
            } else {
                tipSelectorContainer.classList.add('hidden');
                // Reset tip if unchecked
                selectedTipType = 'fixed';
                selectedTipValue = 0;
                currentTip = 0;
                const tipBtns = document.querySelectorAll('.tip-option-btn');
                tipBtns.forEach(b => b.classList.remove('border-primary', 'bg-primary/20', 'text-white'));
                if (document.getElementById('custom-tip-input')) document.getElementById('custom-tip-input').value = '';
                renderCheckoutSummary();
            }
        });
    }
    
    // Tip Selection Logic
    const tipBtns = document.querySelectorAll('.tip-option-btn');
    const customTipInput = document.getElementById('custom-tip-input');

    tipBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Deselect all
            tipBtns.forEach(b => b.classList.remove('border-primary', 'bg-primary/20', 'text-white'));
            if (customTipInput) customTipInput.value = '';

            // Select current
            btn.classList.add('border-primary', 'bg-primary/20', 'text-white');
            
            const type = btn.getAttribute('data-tip-type');
            const val = parseInt(btn.getAttribute('data-tip-value'));

            if (type === 'percent') {
                selectedTipType = 'percent';
                selectedTipValue = val;
            } else {
                selectedTipType = 'fixed';
                selectedTipValue = val;
                currentTip = val;
            }
            renderCheckoutSummary();
        });
    });

    if (customTipInput) {
        customTipInput.addEventListener('input', (e) => {
            // Deselect buttons
            tipBtns.forEach(b => b.classList.remove('border-primary', 'bg-primary/20', 'text-white'));
            
            selectedTipType = 'fixed';
            selectedTipValue = parseInt(e.target.value) || 0;
            currentTip = selectedTipValue;
            renderCheckoutSummary();
        });
    }

    // Default payment selection
    const defaultPaymentMethod = document.querySelector('.payment-method[data-method="bkash"]');
    if (defaultPaymentMethod) defaultPaymentMethod.click();

    const createAccountCheckbox = document.getElementById('create-account-checkbox');
    if (createAccountCheckbox) {
        createAccountCheckbox.addEventListener('change', (e) => {
            const passField = document.getElementById('account-password-field');
            if (passField) {
                if (e.target.checked) passField.classList.remove('hidden');
                else passField.classList.add('hidden');
            }
            renderCheckoutSummary(); 
        });
    }

    const paymentMethods = document.querySelectorAll('.payment-method');
    paymentMethods.forEach(method => {
        method.addEventListener('click', () => {
            const type = method.getAttribute('data-method');
            selectedPaymentMethod = type;

            paymentMethods.forEach(m => {
                m.classList.remove('border-primary', 'bg-primary/5');
                const dot = m.querySelector('.radio-dot');
                if (dot) dot.classList.add('hidden');
            });
            method.classList.add('border-primary', 'bg-primary/5');
            const dot = method.querySelector('.radio-dot');
            if (dot) dot.classList.remove('hidden');

            const details = document.getElementById('payment-details-container');
            const instructions = document.getElementById('payment-instructions');
            const submitBtnText = document.getElementById('submit-btn-text');
            const subTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            // Re-calculate Total for payment info
            let discount = 0;
            const createAccountCheckbox = document.getElementById('create-account-checkbox');
            if (createAccountCheckbox && createAccountCheckbox.checked) {
                discount = Math.round(subTotal * 0.10);
            }
            const totalPrice = (subTotal - discount) + currentTip;

            if (details && instructions) {
                if (type === 'whatsapp') {
                    details.classList.add('hidden');
                    if (submitBtnText) submitBtnText.innerHTML = `অর্ডার করুন WhatsApp এ <i data-lucide="arrow-right" class="w-5 h-5 group-hover:translate-x-1 transition-transform"></i>`;
                } else {
                    details.classList.remove('hidden');
                    if (submitBtnText) submitBtnText.innerHTML = `অর্ডার সম্পন্ন করুন <i data-lucide="arrow-right" class="w-5 h-5 group-hover:translate-x-1 transition-transform"></i>`;
                    
                    let html = '';
                    if (type === 'bkash') {
                        html = `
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
                                        <p class="text-xl font-black text-white mt-4 border-t border-zinc-800 pt-4">💰 মোট পরিমাণ: <span class="text-primary text-3xl">Tk ${totalPrice}</span></p>
                                    </div>
                                </div>
                            </div>
                        `;
                    } else if (type === 'nagad') {
                        html = `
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
                                        <p class="text-xl font-black text-white mt-4 border-t border-zinc-800 pt-4">💰 মোট পরিমাণ: <span class="text-primary text-3xl">Tk ${totalPrice}</span></p>
                                    </div>
                                </div>
                            </div>
                        `;
                    } else if (type === 'rocket') {
                        html = `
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
                                        <p class="text-xl font-black text-white mt-4 border-t border-zinc-800 pt-4">💰 মোট পরিমাণ: <span class="text-primary text-3xl">Tk ${totalPrice}</span></p>
                                    </div>
                                </div>
                            </div>
                        `;
                    }
                    instructions.innerHTML = html;
                }
                safeCreateIcons();
            }
        });
    });
}

function renderProductDetail(slug) {
    const mainView = document.getElementById('main-view');
    if (!mainView) return;

    const product = PRODUCTS.find(p => p.slug === slug);
    
    if (!product) {
        mainView.innerHTML = `
            <div class="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
                <div class="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mb-6 font-black text-4xl italic">!</div>
                <h2 class="text-4xl font-black tracking-tighter mb-4">Product Not Found</h2>
                <p class="text-zinc-500 mb-10 max-w-md">The product you are looking for does not exist or has been removed.</p>
                <a href="/" onclick="event.preventDefault(); window.history.pushState({}, '', '/'); handleRouting();" class="px-10 py-4 bg-primary text-white font-black uppercase tracking-widest rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-primary/20">Back to Home</a>
            </div>
        `;
        document.title = "Product Not Found | EasySub";
        return;
    }

    // Update SEO
    document.title = `${product.name} | EasySub`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', product.description || "");

    const variants = product.variants && product.variants.length > 0 ? product.variants : [{ name: 'Default', price: product.price || 0, oldPrice: product.oldPrice || 0 }];
    
    // Determine default variant index
    let defaultIndex = variants.findIndex(v => v.default === true);
    if (defaultIndex === -1) defaultIndex = 0;

    // Task 2 — ViewContent Event
    if (typeof fbq !== 'undefined') {
        fbq('track', 'ViewContent', {
            content_ids: [product.id],
            content_name: product.name,
            content_type: 'product',
            currency: 'BDT',
            value: variants[defaultIndex].price
        });
    }

    mainView.innerHTML = `
                <div id="product-detail-view" class="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-20 animate-fade-in max-w-5xl">
                <!-- Back Button -->
                <a href="/" onclick="event.preventDefault(); window.history.pushState({}, '', '/'); handleRouting();" class="inline-flex items-center gap-2 text-zinc-500 hover:text-white transition-all mb-6 md:mb-10 group">
                <i data-lucide="arrow-left" class="w-4 h-4 group-hover:-translate-x-1 transition-transform"></i>
                <span class="text-[10px] font-bold uppercase tracking-widest">Back to Shopping</span>
            </a>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
                <!-- 1. Large Image -->
                <div class="space-y-6">
                    <div class="relative aspect-square rounded-[2rem] overflow-hidden border border-white/5 bg-zinc-900 shadow-2xl">
                        <img src="${product.image}" class="w-full h-full object-cover" alt="${product.name}" loading="eager" fetchpriority="high" decoding="async">
                        ${product.badge ? `<div class="absolute top-6 left-6 px-4 py-1.5 bg-primary text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-xl shadow-primary/20">${product.badge}</div>` : ''}
                    </div>
                </div>

                <!-- Product Details Column -->
                <div class="flex flex-col">
                    <!-- 2. Name & Info -->
                    <div class="mb-8">
                        <h1 class="text-4xl md:text-5xl font-black tracking-tighter mb-4 leading-none">${product.name}</h1>
                    </div>

                    <!-- 3. Dynamic Price Display -->
                    <div class="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-5 md:p-6 mb-6 md:mb-8">
                        <div class="flex items-baseline gap-3 md:gap-4 mb-1">
                            <span id="display-price" class="text-4xl md:text-5xl font-black text-primary tracking-tighter transition-all duration-300">Tk 0</span>
                            <span id="display-old-price" class="text-lg md:text-xl text-zinc-600 line-through font-bold transition-all duration-300"></span>
                        </div>
                        <div id="display-discount" class="inline-block px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded uppercase tracking-widest border border-emerald-500/20 transition-all duration-300"></div>
                    </div>

                    <!-- 4. Variant Selector -->
                    <div class="space-y-4 mb-8">
                        <h3 class="text-[10px] font-black uppercase tracking-widest text-zinc-500 flex items-center gap-3">
                            Select Duration
                            <div class="h-px flex-1 bg-zinc-800"></div>
                        </h3>
                        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3" id="variant-grid">
                            ${variants.map((v, idx) => `
                                <div onclick="selectVariant(${idx})" class="variant-box p-4 bg-zinc-900 border border-zinc-800 rounded-2xl cursor-pointer hover:border-zinc-700 transition-all text-center group ${idx === defaultIndex ? 'selected-variant' : ''}" data-index="${idx}">
                                    <p class="font-bold text-zinc-300 text-sm group-hover:text-white transition-colors">${v.name}</p>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- 5. Actions -->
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

                    <!-- 6. Description -->
                    <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 relative overflow-hidden">
                        <div class="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>
                        <h3 class="text-xl font-bold mb-6 flex items-center gap-3">
                            <i data-lucide="info" class="w-5 h-5 text-primary"></i> About this subscription
                        </h3>
                        <div class="prose prose-invert max-w-none">
                            <p class="text-zinc-400 text-sm leading-relaxed whitespace-pre-line">${product.description || 'No description provided.'}</p>
                        </div>
                        
                        <div class="grid grid-cols-2 gap-6 mt-10 pt-8 border-t border-zinc-800">
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                    <i data-lucide="shield-check" class="w-5 h-5"></i>
                                </div>
                                <div>
                                    <p class="text-[10px] font-black uppercase tracking-widest text-zinc-100">Warranty</p>
                                    <p class="text-xs text-zinc-500">Full period cover</p>
                                </div>
                            </div>
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                    <i data-lucide="zap" class="w-5 h-5"></i>
                                </div>
                                <div>
                                    <p class="text-[10px] font-black uppercase tracking-widest text-zinc-100">Delivery</p>
                                    <p class="text-xs text-zinc-500">10-30 mins avg.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Internal state for selection
    window.currentProduct = product;
    window.selectedVariantIndex = defaultIndex;

    // Functions for UI updates
    window.selectVariant = function(index) {
        window.selectedVariantIndex = index;
        
        // Update Grid UI
        document.querySelectorAll('.variant-box').forEach((box, i) => {
            if (i === index) {
                box.classList.add('border-primary', 'bg-primary/5');
                box.classList.remove('border-zinc-800', 'bg-zinc-900');
            } else {
                box.classList.remove('border-primary', 'bg-primary/5');
                box.classList.add('border-zinc-800', 'bg-zinc-900');
            }
        });

        // Update Price UI
        updatePriceDisplay();
        
        // Update Button Text
        const btnText = document.getElementById('add-to-cart-text');
        const buyNowText = document.getElementById('buy-now-text');
        const variantName = variants[index].name;
        if (btnText) btnText.textContent = `Add to Cart — ${variantName}`;
        if (buyNowText) buyNowText.textContent = `Buy Now — ${variantName}`;
    };

    window.updatePriceDisplay = function() {
        const v = variants[window.selectedVariantIndex];
        const priceEl = document.getElementById('display-price');
        const oldPriceEl = document.getElementById('display-old-price');
        const discountEl = document.getElementById('display-discount');

        if (priceEl) priceEl.textContent = `Tk ${v.price}`;
        
        if (oldPriceEl) {
            if (v.oldPrice > v.price) {
                oldPriceEl.textContent = `Tk ${v.oldPrice}`;
                oldPriceEl.classList.remove('hidden');
            } else {
                oldPriceEl.classList.add('hidden');
            }
        }

        if (discountEl) {
            if (v.oldPrice > v.price) {
                const discount = Math.round(((v.oldPrice - v.price) / v.oldPrice) * 100);
                discountEl.textContent = `${discount}% OFF`;
                discountEl.classList.remove('hidden');
            } else {
                discountEl.classList.add('hidden');
            }
        }
    };

    window.handleAddToCartClick = function() {
        addToCartByVariant(window.currentProduct.id, window.selectedVariantIndex);
        
        // Success animation on button
        const btn = document.getElementById('add-to-cart-btn');
        if (btn) {
            const originalHtml = btn.innerHTML;
            btn.innerHTML = `<i data-lucide="check" class="w-5 h-5 text-emerald-500"></i> Added!`;
            btn.classList.add('border-emerald-500/50');
            safeCreateIcons();
            setTimeout(() => {
                btn.innerHTML = originalHtml;
                btn.classList.remove('border-emerald-500/50');
                safeCreateIcons();
            }, 2000);
        }
    };

    window.handleBuyNowClick = function() {
        // Add to cart
        addToCartByVariant(window.currentProduct.id, window.selectedVariantIndex);
        // Redirect to checkout
        setTimeout(() => {
            window.history.pushState({}, '', '/checkout');
            handleRouting();
            closeCart();

            // Task 4 — InitiateCheckout Event
            if (typeof fbq !== 'undefined') {
                const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
                fbq('track', 'InitiateCheckout', {
                    currency: 'BDT',
                    value: totalPrice,
                    num_items: totalCount
                });
            }
        }, 100);
    };

    // Initialize UI
    selectVariant(defaultIndex);
    
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    safeCreateIcons();
}

function handleRouting() {
    const path = window.location.pathname;
    const mainView = document.getElementById('main-view');
    if (!mainView) return;

    if (path.startsWith('/product/')) {
        const slug = path.split('/product/')[1].split('/')[0];
        if (slug) {
            renderProductDetail(slug);
            return;
        }
    }
    
    if (path === '/checkout') {
        renderCheckoutPage();
        return;
    }
    
    // Default to home
    if (mainView.innerHTML !== HOME_HTML && (path === '/' || path === '/index.html' || path === '')) {
        mainView.innerHTML = HOME_HTML;
        // Re-initialize home elements
        heroSlider = document.getElementById('hero-slider');
        productGrid = document.getElementById('product-grid');
        topPicksGrid = document.getElementById('top-picks-grid');
        faqContainer = document.getElementById('faq-container');
        
        renderSlider();
        renderFAQs();
        renderProducts();
        setupNewsletter();
        safeCreateIcons();
        document.title = "EasySub | Premium Digital Subscriptions";
    }
}


window.addToCartByVariant = function(productId, variantIndex) {
    const product = PRODUCTS.find(p => p.id.toString() === productId.toString());
    if (!product) return;

    const variants = product.variants && product.variants.length > 0 ? product.variants : [{ name: 'Default', price: product.price || 0 }];
    const variant = variants[variantIndex];
    if (!variant) return;

    const cartItem = { 
        ...product, 
        variant: variant.name,
        price: variant.price,
        variantIndex: variantIndex,
        id: `${productId}-${variantIndex}` 
    };
    
    const existing = cart.find(item => item.id === cartItem.id);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...cartItem, quantity: 1 });
    }
    
    saveCart();
    updateCartUI();
    showToast('Product added to cart!');
    openCart();

    // Task 3 — AddToCart Event
    if (typeof fbq !== 'undefined' && product) {
        fbq('track', 'AddToCart', {
            content_ids: [productId],
            content_name: product.name,
            content_type: 'product',
            currency: 'BDT',
            value: variant.price
        });
    }
};

// --- Product Logic ---
window.incrementViewCount = function(productId) {
    if (typeof PRODUCTS === 'undefined') return;
    const product = PRODUCTS.find(p => p.id === productId || p.id == productId);
    if (product) {
        product.viewCount = (product.viewCount || 0) + 1;
        localStorage.setItem('products', JSON.stringify(PRODUCTS));
    }
};

function renderProducts(filter = null) {
    // Determine Top Picks
    let topPicks = PRODUCTS.filter(p => p.section === 'top_picks').sort((a,b) => (a.order_index || 0) - (b.order_index || 0));
    
    // Determine All Products
    let allProducts = PRODUCTS.filter(p => p.section !== 'top_picks').sort((a,b) => (a.order_index || 0) - (b.order_index || 0));

    // Reusable rendering function
    const generateProductHTML = (product) => {
        const variants = product.variants && product.variants.length > 0 ? product.variants : [{ name: 'Default', price: product.price || 0, oldPrice: product.oldPrice || 0 }];
        const lowestPrice = Math.min(...variants.map(v => v.price));
        const defaultVariant = variants.find(v => v.price === lowestPrice) || variants[0];
        const oldPrice = defaultVariant.oldPrice || product.oldPrice || 0;
        
        return `
            <div class="product-card animate-fade-in group relative flex h-full flex-col overflow-hidden rounded-2xl bg-zinc-950 border border-white/5 transition-all duration-500 hover:border-white/10 hover:shadow-[0_8px_30px_rgb(0,0,0,0.5)] hover:-translate-y-1">
                <a href="/product/${product.slug}" class="absolute inset-0 z-10" onclick="incrementViewCount('${product.id}');"></a>
                
                <!-- Image Section -->
                <div class="relative aspect-[4/5] sm:aspect-square overflow-hidden bg-zinc-900/50">
                    <img src="${product.image}" class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" alt="${product.name}" loading="lazy" decoding="async" width="400" height="400">
                    
                    <!-- Subtle Dark Overlay on Hover -->
                    <div class="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/10"></div>
                    
                    <!-- Badges -->
                    <div class="absolute top-3 left-3 flex flex-col gap-2 z-20">
                        ${product.badge ? `<span class="px-2.5 py-1 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">${product.badge}</span>` : ''}
                        ${oldPrice > lowestPrice && !product.badge ? `<span class="px-2.5 py-1 bg-red-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg">Sale</span>` : ''}
                    </div>
                </div>
                
                <!-- Content Section -->
                <div class="flex flex-col flex-grow p-4 md:p-5 relative z-20">
                    <!-- Title -->
                    <div class="mb-1.5 md:mb-2 flex-grow">
                        <h3 class="text-[13px] md:text-sm font-semibold text-zinc-300 transition-colors duration-300 group-hover:text-white line-clamp-2 leading-snug">${product.name}</h3>
                    </div>
                    
                    <!-- Price -->
                    <div class="mb-3 md:mb-4 flex items-center gap-2">
                        <span class="text-sm md:text-base font-bold text-white">Tk ${lowestPrice}</span>
                        ${oldPrice > lowestPrice ? `<span class="text-[10px] md:text-xs text-zinc-500 line-through">Tk ${oldPrice}</span>` : ''}
                    </div>
                    
                    <!-- Button -->
                    <div class="relative z-30 mt-auto">
                        <button class="w-full rounded-xl bg-zinc-900/80 px-4 py-2 md:py-2.5 text-[11px] md:text-xs font-bold text-white border border-white/5 transition-all duration-300 hover:bg-white hover:text-black hover:border-white shadow-sm flex justify-center items-center gap-1.5" onclick="event.preventDefault(); addToCart('${product.id}'); incrementViewCount('${product.id}');">
                            <span class="hidden sm:inline-block">Add to Cart</span>
                            <span class="inline-block sm:hidden">Add</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    };

    if (topPicksGrid) {
        topPicksGrid.innerHTML = topPicks.map(generateProductHTML).join('');
    }

    if (productGrid) {
        let filtered = filter ? allProducts.filter(p => p.category === filter) : allProducts;
        
        // Apply Filters
        if (filterState.minPrice !== null) filtered = filtered.filter(p => p.price >= filterState.minPrice);
        if (filterState.maxPrice !== null) filtered = filtered.filter(p => p.price <= filterState.maxPrice);
        if (filterState.category !== null && filterState.category !== '') filtered = filtered.filter(p => p.category === filterState.category);

        // Apply Sort
        if (currentSort === 'low') filtered.sort((a, b) => a.price - b.price);
        else if (currentSort === 'high') filtered.sort((a, b) => b.price - a.price);
        else if (currentSort === 'newest') filtered.sort((a, b) => b.id - a.id);
        else if (currentSort === 'popular') filtered.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));

        if (filtered.length === 0) {
            productGrid.innerHTML = `
                <div class="col-span-full py-16 flex flex-col items-center justify-center text-center animate-fade-in">
                    <div class="w-16 h-16 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center mb-4">
                        <i data-lucide="package-x" class="w-8 h-8 text-zinc-500"></i>
                    </div>
                    <h3 class="text-xl font-bold text-white mb-2">No Products Found</h3>
                    <p class="text-zinc-500 max-w-sm">We couldn't find any products matching your current filters. Try adjusting your search criteria.</p>
                    <button onclick="document.getElementById('reset-filters').click()" class="mt-6 px-6 py-2 bg-white text-black text-sm font-bold rounded-lg hover:bg-zinc-200 transition-colors">
                        Clear Filters
                    </button>
                </div>
            `;
        } else {
            productGrid.innerHTML = filtered.map(generateProductHTML).join('');
        }
    }
    
    safeCreateIcons();
}

// --- FAQ Logic ---
function renderFAQs() {
    if (!faqContainer) return;
    if (faqContainer) {
        faqContainer.innerHTML = FAQS.map((faq, index) => `
            <div class="faq-item border-b border-zinc-800">
                <button class="w-full py-5 flex justify-between items-center text-left focus:outline-none" onclick="toggleFAQ(${index})">
                    <span class="text-lg font-medium text-zinc-100">${faq.question}</span>
                    <i data-lucide="chevron-down" class="w-5 h-5 text-zinc-400 transition-transform duration-300"></i>
                </button>
                <div class="faq-answer">
                    <p class="text-zinc-400 leading-relaxed">${faq.answer}</p>
                </div>
            </div>
        `).join('');
    }
    safeCreateIcons();
}

window.toggleFAQ = function(index) {
    if (!faqContainer) return;
    const items = faqContainer.querySelectorAll('.faq-item');
    items.forEach((item, i) => {
        if (i === index) {
            item.classList.toggle('active');
            const icon = item.querySelector('[data-lucide="chevron-down"]');
            if (icon) icon.style.transform = item.classList.contains('active') ? 'rotate(180deg)' : 'rotate(0)';
        } else {
            item.classList.remove('active');
            const icon = item.querySelector('[data-lucide="chevron-down"]');
            if (icon) icon.style.transform = 'rotate(0)';
        }
    });
}

window.showToast = function(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `fixed bottom-24 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 rounded-2xl font-bold text-sm shadow-2xl transform transition-all duration-300 translate-y-10 opacity-0 ${
        type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
    }`;
    toast.innerHTML = `
        <div class="flex items-center gap-3">
            <i data-lucide="${type === 'success' ? 'check-circle' : 'alert-circle'}" class="w-5 h-5"></i>
            ${message}
        </div>
    `;
    document.body.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    // Animate in
    setTimeout(() => {
        toast.classList.remove('translate-y-10', 'opacity-0');
    }, 10);

    // Animate out
    setTimeout(() => {
        toast.classList.add('translate-y-10', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- Cart Logic ---
window.addToCart = function(productId) {
    const product = PRODUCTS.find(p => p.id.toString() === productId.toString());
    if (!product) return;

    const defaultIndex = product.defaultVariantIndex !== undefined ? product.defaultVariantIndex : 0;
    const variants = product.variants && product.variants.length > 0 ? product.variants : [{ name: 'Default', price: product.price || 0 }];
    const variant = variants[defaultIndex] || variants[0];

    const cartItem = { 
        ...product, 
        variant: variant.name,
        price: variant.price,
        variantIndex: defaultIndex,
        id: `${productId}-${defaultIndex}` 
    };
    
    const existing = cart.find(item => item.id === cartItem.id);
    
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...cartItem, quantity: 1 });
    }
    
    saveCart();
    updateCartUI();
    showToast('Product added to cart!');
    openCart();

    // Task 3 — AddToCart Event
    if (typeof fbq !== 'undefined' && product) {
        fbq('track', 'AddToCart', {
            content_ids: [productId],
            content_name: product.name,
            content_type: 'product',
            currency: 'BDT',
            value: variant.price
        });
    }
};

window.changeCartItemVariant = function(cartItemId, newVariantIndex) {
    const itemIndex = cart.findIndex(item => item.id === cartItemId);
    if (itemIndex === -1) return;

    const item = cart[itemIndex];
    // Extract product ID correctly by removing the last hyphen and variant index
    const lastHyphenIndex = cartItemId.lastIndexOf('-');
    const productId = lastHyphenIndex !== -1 ? cartItemId.substring(0, lastHyphenIndex) : cartItemId;
    
    const product = PRODUCTS.find(p => p.id.toString() === productId.toString());
    if (!product) return;

    const variants = product.variants && product.variants.length > 0 ? product.variants : [{ name: 'Default', price: product.price || 0 }];
    const newVariant = variants[newVariantIndex];
    if (!newVariant) return;

    const newId = `${productId}-${newVariantIndex}`;
    
    // Check if another item with the same variant already exists
    const existingIndex = cart.findIndex((it, idx) => it.id === newId && idx !== itemIndex);

    if (existingIndex !== -1) {
        // Merge with existing
        cart[existingIndex].quantity += item.quantity;
        cart.splice(itemIndex, 1);
    } else {
        // Update current item
        item.id = newId;
        item.variant = newVariant.name;
        item.price = newVariant.price;
        item.variantIndex = parseInt(newVariantIndex);
    }

    saveCart();
    updateCartUI();
}

window.removeFromCart = function(productId) {
    cart = cart.filter(item => item.id.toString() !== productId.toString());
    saveCart();
    updateCartUI();
}

window.updateQuantity = function(productId, delta) {
    const item = cart.find(item => item.id.toString() === productId.toString());
    if (item) {
        item.quantity = Math.max(1, item.quantity + delta);
        saveCart();
        updateCartUI();
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartUI() {
    // Cleanup cart: remove items that no longer exist in PRODUCTS
    if (typeof PRODUCTS !== 'undefined' && PRODUCTS.length > 0) {
        const initialCartLength = cart.length;
        cart = cart.filter(item => {
            const lastHyphenIndex = item.id.lastIndexOf('-');
            const productId = lastHyphenIndex !== -1 ? item.id.substring(0, lastHyphenIndex) : item.id;
            return PRODUCTS.some(p => p.id.toString() === productId.toString());
        });
        if (cart.length !== initialCartLength) {
            saveCart();
        }
    }

    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    cartCountElements.forEach(el => {
        if (el) {
            if (totalCount > 0) {
                el.textContent = totalCount;
                el.classList.remove('hidden');
            } else {
                el.classList.add('hidden');
            }
        }
    });

    const cartCountSidebar = document.getElementById('cart-count-sidebar');
    if (cartCountSidebar) cartCountSidebar.textContent = totalCount;
    if (cartTotalElement) cartTotalElement.textContent = `Tk ${totalPrice}`;

    if (cart.length === 0) {
        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = `
                <div class="h-full flex flex-col items-center justify-center text-zinc-500 gap-4 py-12 animate-fade-in">
                    <div class="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center mb-2">
                        <i data-lucide="shopping-cart" class="w-10 h-10 text-zinc-600"></i>
                    </div>
                    <p class="text-white font-bold text-lg">Your cart is empty</p>
                    <p class="text-xs text-zinc-500 max-w-[200px] text-center mb-4">Looks like you haven't added anything to your cart yet.</p>
                    <button class="px-6 py-3 bg-white text-black font-bold rounded-xl text-sm hover:bg-zinc-200 transition-colors cart-close w-full max-w-[200px]">Start Shopping</button>
                </div>
            `;
        }
    } else {
        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = cart.map(item => {
                const lastHyphenIndex = item.id.lastIndexOf('-');
                const productId = lastHyphenIndex !== -1 ? item.id.substring(0, lastHyphenIndex) : item.id;
                const product = PRODUCTS.find(p => p.id.toString() === productId.toString());
                const variants = product ? (product.variants && product.variants.length > 0 ? product.variants : [{ name: 'Default', price: product.price || 0 }]) : [];

                return `
                    <div class="flex gap-4 group animate-fade-in bg-zinc-900/30 p-3 rounded-2xl border border-white/20">
                        <div class="w-16 h-16 bg-zinc-900 rounded-xl overflow-hidden flex-shrink-0 border border-zinc-800">
                            <img src="${item.image}" class="w-full h-full object-cover" alt="${item.name}" loading="lazy" decoding="async" width="64" height="64">
                        </div>
                        <div class="flex-grow">
                            <div class="flex justify-between items-start mb-1">
                                <h4 class="font-bold text-[13px] line-clamp-1 text-zinc-100">${item.name}</h4>
                                <button class="text-zinc-600 hover:text-red-500 transition-colors" onclick="removeFromCart('${item.id}')">
                                    <i data-lucide="x" class="w-3.5 h-3.5"></i>
                                </button>
                            </div>
                            
                            <div class="mb-3">
                                <select onchange="changeCartItemVariant('${item.id}', this.value)" class="bg-transparent text-[11px] text-zinc-400 font-medium focus:outline-none cursor-pointer hover:text-blue-400 transition-colors">
                                    ${variants.map((v, i) => `<option value="${i}" ${item.variantIndex === i ? 'selected' : ''} class="bg-zinc-900">${v.name} - Tk ${v.price}</option>`).join('')}
                                </select>
                            </div>

                            <div class="flex items-center justify-between">
                                <div class="flex items-center bg-zinc-950 rounded-lg border border-white/5 p-0.5">
                                    <button class="p-1 hover:text-blue-500 transition-colors" onclick="updateQuantity('${item.id}', -1)"><i data-lucide="minus" class="w-3 h-3"></i></button>
                                    <span class="w-6 text-center text-[11px] font-black">${item.quantity}</span>
                                    <button class="p-1 hover:text-blue-500 transition-colors" onclick="updateQuantity('${item.id}', 1)"><i data-lucide="plus" class="w-3 h-3"></i></button>
                                </div>
                                <p class="text-white font-black text-sm">Tk ${item.price * item.quantity}</p>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }
    }
    safeCreateIcons();
    renderCheckoutSummary();
}

// --- Checkout Logic ---
function renderCheckoutSummary() {
    const subTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const subtotalEl = document.getElementById('checkout-subtotal');
    if (subtotalEl) subtotalEl.textContent = `Tk ${subTotal}`;

    // Discount Logic
    const createAccountCheckbox = document.getElementById('create-account-checkbox');
    const discountRow = document.getElementById('discount-row');
    const discountEl = document.getElementById('checkout-discount');
    
    let discount = 0;
    if (createAccountCheckbox && createAccountCheckbox.checked) {
        discount = Math.round(subTotal * 0.10);
        if (discountRow) discountRow.classList.remove('hidden');
        if (discountEl) discountEl.textContent = `- Tk ${discount}`;
    } else {
        if (discountRow) discountRow.classList.add('hidden');
    }

    const discountedSubtotal = subTotal - discount;

    // Update percentage tip labels on buttons based on discounted price
    const tipCalc10 = document.querySelector('.tip-calc-10');
    const tipCalc15 = document.querySelector('.tip-calc-15');
    const tipCalc20 = document.querySelector('.tip-calc-20');
    
    const val10 = Math.round(discountedSubtotal * 0.10);
    const val15 = Math.round(discountedSubtotal * 0.15);
    const val20 = Math.round(discountedSubtotal * 0.20);
    
    if (tipCalc10) tipCalc10.textContent = `Tk ${val10}`;
    if (tipCalc15) tipCalc15.textContent = `Tk ${val15}`;
    if (tipCalc20) tipCalc20.textContent = `Tk ${val20}`;

    // Calculate current tip value if percentage is selected
    if (selectedTipType === 'percent') {
        currentTip = Math.round(discountedSubtotal * (selectedTipValue / 100));
    } else {
        currentTip = selectedTipValue;
    }

    // Tip Row
    const tipRow = document.getElementById('tip-row');
    const tipEl = document.getElementById('checkout-tip');
    if (tipRow && tipEl) {
        if (currentTip > 0) {
            tipRow.classList.remove('hidden');
            tipEl.textContent = `Tk ${currentTip}`;
        } else {
            tipRow.classList.add('hidden');
        }
    }

    const totalPrice = discountedSubtotal + currentTip;

    if (checkoutTotalElement) {
        checkoutTotalElement.textContent = `Tk ${totalPrice}`;
    }

    // Refresh payment instructions if a method is selected
    if (selectedPaymentMethod && selectedPaymentMethod !== 'whatsapp') {
        const instructions = document.getElementById('payment-instructions');
        if (instructions) {
             const method = document.querySelector(`.payment-method[data-method="${selectedPaymentMethod}"]`);
             if (method) method.click();
        }
    }
    
    if (checkoutItemsContainer) {
        checkoutItemsContainer.innerHTML = cart.map(item => `
            <div class="flex justify-between items-center py-4 border-b border-white/5 last:border-0">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 bg-zinc-800 rounded-2xl overflow-hidden border border-white/10 flex-shrink-0">
                        <img src="${item.image}" class="w-full h-full object-cover" alt="${item.name}" loading="lazy" decoding="async" width="56" height="56">
                    </div>
                    <div>
                        <p class="text-sm font-bold text-zinc-100 mb-1">${item.name}</p>
                        <div class="flex items-center gap-2">
                            <span class="text-[10px] text-zinc-500 font-black uppercase tracking-widest bg-zinc-800 px-2 py-0.5 rounded-md">QTY: ${item.quantity}</span>
                            ${item.variant && item.variant !== 'Default' ? `<span class="text-[10px] text-blue-500 font-black uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded-md">${item.variant}</span>` : ''}
                        </div>
                    </div>
                </div>
                <div class="text-right whitespace-nowrap ml-4">
                    <p class="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mb-0.5">Price</p>
                    <p class="text-base font-black text-white">Tk ${item.price * item.quantity}</p>
                </div>
            </div>
        `).join('');
    }
}

async function handleCheckout(e) {
    if (e) e.preventDefault();
    
    const submitBtn = e ? e.target.querySelector('button[type="submit"]') : document.querySelector('#checkout-form button[type="submit"]');
    const submitBtnText = document.getElementById('submit-btn-text');
    const originalBtnContent = submitBtnText ? submitBtnText.innerHTML : '';

    const nameEl = document.getElementById('customer-name');
    const contactEl = document.getElementById('customer-contact');
    const last4El = document.getElementById('last-4-digits');
    const createAccountCheckbox = document.getElementById('create-account-checkbox');
    const passwordEl = document.getElementById('account-password');
    
    const name = nameEl ? nameEl.value : '';
    const contact = contactEl ? contactEl.value.trim() : '';
    const last4 = last4El ? last4El.value : '';
    const createAccount = createAccountCheckbox ? createAccountCheckbox.checked : false;
    const password = passwordEl ? passwordEl.value : '';
    
    if (!name || !selectedPaymentMethod) {
        if (!selectedPaymentMethod) reportSystemError('Payment Method Not Selected', 'User tried to checkout without selecting a payment method.');
        showToast('Please fill in your name and select a payment method.', 'error');
        return;
    }

    if (!contact) {
        showToast('Please provide your WhatsApp number.', 'error');
        return;
    }

    let phone = contact;

    if (createAccount && !password) {
        showToast('Please set a password for your new account.', 'error');
        return;
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        if (submitBtnText) submitBtnText.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Processing...';
        safeCreateIcons();
    }

    const subTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Discount Calculation
    let discount = 0;
    if (createAccount) {
        discount = Math.round(subTotal * 0.10);
    }

    const discountedSubtotal = subTotal - discount;
    const totalPrice = discountedSubtotal + currentTip;
    
    let ip = 'Unknown';
    try {
        const ipRes = await fetch('https://api.ipify.org?format=json');
        const ipData = await ipRes.json();
        ip = ipData.ip;
    } catch(e) {}
    const device = navigator.userAgent;

    // Handle Identity / User Sync
    let user_id = null; // We'll grab this to associate with order if possible.
    try {
        const usersRes = await fetch('/api/users');
        if (usersRes.ok) {
            const users = await usersRes.json();
            const existingUser = users.find(u => phone && u.phone === phone);
            
            if (existingUser) {
                if (createAccount && existingUser.password) {
                    showToast('Account already exists. Please login.', 'error');
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        if (submitBtnText) submitBtnText.innerHTML = 'Complete Order';
                        safeCreateIcons();
                    }
                    return;
                }

                // Link order, update user
                user_id = existingUser.id;
                let ipHistory = existingUser.ip_history || [];
                if (!ipHistory.includes(ip)) ipHistory.push(ip);
                let tag = existingUser.customer_tag || 'new';
                const newCount = (existingUser.order_count || 0) + 1;
                const newSpent = (existingUser.total_spent || 0) + totalPrice;
                
                if (ipHistory.length >= 4) tag = 'suspicious';
                else if (newSpent >= 5000) tag = 'vip';
                else if (newCount >= 2) tag = 'returning';
                
                const updateData = {
                    id: existingUser.id, phone: existingUser.phone,
                    ip_history: ipHistory, order_count: newCount, total_spent: newSpent,
                    customer_tag: tag, last_seen: new Date().toISOString()
                };

                // If user doesn't have a password and they chose to create an account, set password now
                if (createAccount && !existingUser.password && password) {
                    updateData.password = password;
                    updateData.name = name; // Update name too
                }

                await fetch('/api/users', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updateData)
                });

                if (createAccount) {
                    currentUser = { ...existingUser, ...updateData };
                    localStorage.setItem('easysub_current_user', JSON.stringify(currentUser));
                    updateAuthUI();
                }
            } else {
                // Create user if not exists
                const newUserPayload = {
                    name, phone, password: (createAccount ? password : null),
                    ip_history: [ip], order_count: 1, total_spent: totalPrice,
                    customer_tag: 'new', first_seen: new Date().toISOString(), last_seen: new Date().toISOString()
                };

                const createRes = await fetch('/api/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newUserPayload)
                });
                
                if (createRes.ok) {
                    const resData = await createRes.json();
                    user_id = resData.user?.id;
                }
                
                if (createAccount) {
                    currentUser = { ...newUserPayload, password: 'hashed', id: user_id };
                    localStorage.setItem('easysub_current_user', JSON.stringify(currentUser));
                    updateAuthUI();
                }
            }
        }
    } catch(err) {
        console.warn('User sync failed:', err);
    }

    const newOrder = {
        date: new Date().toISOString(),
        items: cart.map(item => ({ id: item.id, name: item.name, quantity: item.quantity, price: item.price })),
        total: totalPrice,
        tip: currentTip,
        discount: discount,
        status: 'Pending',
        paymentMethod: last4 ? `${selectedPaymentMethod} - ${last4}` : selectedPaymentMethod,
        customer: {
            name: name,
            phone: phone,
            whatsapp: phone,
            last4: last4
        },
        ip_address: ip,
        device_type: device,
        pixel_purchase_fired: false,
        user_id: user_id
    };

    // Sync order to server instantly - WAIT for it
    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newOrder)
        });
        
        if (!response.ok) {
            const errorData = await response.json().catch(()=>({}));
            reportSystemError('Order Creation Failed', errorData.error || 'API returned non-ok status', { order: newOrder });
            throw new Error(errorData.error || 'Failed to sync order to server');
        }

        const responseData = await response.json();
        const orderId = responseData.id || ('ES' + Math.floor(Math.random() * 100000));
        newOrder.id = orderId;

        // Save to local storage only after successful server sync
        orders.unshift(newOrder);
        localStorage.setItem('orders', JSON.stringify(orders));

        // Note: Purchase pixel event moved to Admin confirmation step
        window.orderPlacedSuccessfully = true;
        localStorage.removeItem('checkout_abandoned_candidate');

        // Open WhatsApp
        const shopNumber = '8801830036814';
        const orderDetails = cart.map(item => `- ${item.name} (${item.variant}): Tk ${item.price * item.quantity}`).join('\n');
        
        let message = '';
        if (selectedPaymentMethod === 'whatsapp') {
            message = `আসসালামু আলাইকুম! আমি একটি অর্ডার করতে চাই।\n\n` +
                      `🛒 অর্ডার তথ্য:\n` +
                      `${orderDetails}\n\n` +
                      `${discount > 0 ? `ডিসকাউন্ট (10%): - Tk ${discount}\n` : ''}` +
                      `${currentTip > 0 ? `টিপস: Tk ${currentTip}\n` : ''}` +
                      `💰 মোট: Tk ${totalPrice}\n\n` +
                      `অর্ডার আইডি: ${orderId}\n` +
                      `কাস্টমার নাম: ${name}\n` +
                      `অনুগ্রহ করে আমাকে বিস্তারিত জানিয়ে সাহায্য করুন।`;
        } else {
             message = `আসসালামু আলাইকুম! আমি পেমেন্ট সম্পন্ন করে একটি অর্ডার করেছি।\n\n` +
                       `🛒 অর্ডার তথ্য:\n` +
                       `${orderDetails}\n\n` +
                       `${discount > 0 ? `ডিসকাউন্ট (10%): - Tk ${discount}\n` : ''}` +
                       `${currentTip > 0 ? `টিপস: Tk ${currentTip}\n` : ''}` +
                       `💰 মোট: Tk ${totalPrice}\n\n` +
                       `✅ পেমেন্ট তথ্য:\n` +
                       `মেথড: ${selectedPaymentMethod.toUpperCase()}\n` +
                       `লেনদেনের শেষ ৪ ডিজিট: ${last4}\n\n` +
                       `👤 কাস্টমার তথ্য:\n` +
                       `নাম: ${name}\n` +
                       `ID: ${orderId}\n\n` +
                       `অনুগ্রহ করে পেমেন্ট চেক করে আমার অর্ডারটি কনফার্ম করুন। ধন্যবাদ!`;
        }

        window.open(`https://wa.me/${shopNumber}?text=${encodeURIComponent(message)}`, '_blank');
        
        // Clear cart and redirect
        cart = [];
        saveCart();
        updateCartUI();
        showHome();
        showToast('Order placed successfully!', 'success');
    } catch (e) {
        console.error('Order sync failed:', e);
        showToast(e.message || 'Failed to place order. Please try again.', 'error');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            if (submitBtnText) submitBtnText.innerHTML = originalBtnContent;
            safeCreateIcons();
        }
    }
}

// --- Auth Logic ---
function openLogin() {
    const modal = document.getElementById('login-modal');
    if (modal) modal.classList.remove('hidden');
}

function closeLogin() {
    const modal = document.getElementById('login-modal');
    if (modal) modal.classList.add('hidden');
}

window.toggleAuthMode = function() {
    isSignUp = !isSignUp;
    const title = document.getElementById('auth-title');
    const subtitle = document.getElementById('auth-subtitle');
    const signupFields = document.getElementById('signup-fields');
    const switchText = document.getElementById('auth-switch-text');

    if (isSignUp) {
        if (title) title.textContent = 'Create Account';
        if (subtitle) subtitle.textContent = 'Join us today';
        if (signupFields) signupFields.classList.remove('hidden');
    } else {
        if (title) title.textContent = 'Welcome Back';
        if (subtitle) subtitle.textContent = 'Login to your account';
        if (signupFields) signupFields.classList.add('hidden');
    }
    
    if (switchText) {
        if (isSignUp) {
            switchText.innerHTML = 'Already have an account? <button id="auth-switch-btn" class="text-primary font-bold hover:underline" onclick="toggleAuthMode()">Login</button>';
        } else {
            switchText.innerHTML = 'Don\'t have an account? <button id="auth-switch-btn" class="text-primary font-bold hover:underline" onclick="toggleAuthMode()">Sign Up</button>';
        }
    }
}

async function handleAuth(e) {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalBtnContent = submitBtn ? submitBtn.innerHTML : '';

    const identifierEl = document.getElementById('auth-identifier');
    const passwordEl = document.getElementById('auth-password');
    const nameEl = document.getElementById('auth-name');
    
    const identifier = identifierEl ? identifierEl.value.trim() : '';
    const password = passwordEl ? passwordEl.value : '';
    const name = nameEl ? nameEl.value : '';

    let phone = identifier;

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin mx-auto"></i>';
        safeCreateIcons();
    }

    try {
        if (isSignUp) {
            const res = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, phone, password })
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to create account');
            }

            const newUser = await res.json();
            currentUser = newUser;
            showToast(`Welcome, ${currentUser.name}!`);
        } else {
            // Login logic
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier, password })
            });
            
            if (!res.ok) {
                const errData = await res.json();
                if (errData.error === 'Incorrect password') {
                    reportSystemError('Login Failed: Wrong Password', `Phone: ${identifier}`);
                }
                if (errData.error === 'No password set. Please sign up to set a password.') {
                    showToast(errData.error, 'error');
                    toggleAuthMode();
                    return;
                }
                throw new Error(errData.error || 'Authentication failed');
            }

            const user = await res.json();
            currentUser = user;
            showToast(`Welcome back, ${currentUser.name}!`);
        }

        localStorage.setItem('easysub_current_user', JSON.stringify(currentUser));
        updateAuthUI();
        closeLogin();
    } catch (err) {
        if (err.message !== 'Incorrect password' && err.message !== 'Account not found' && err.message !== 'Account already exists. Please login.') {
            console.error('Auth error:', err);
        }
        showToast(err.message || 'Authentication failed', 'error');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnContent;
            safeCreateIcons();
        }
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('easysub_current_user');
    updateAuthUI();
    alert('Logged out successfully.');
}

function updateAuthUI() {
    const authUserName = document.getElementById('auth-user-name');
    const authStatusText = document.getElementById('auth-status-text');
    const authUserAvatar = document.getElementById('auth-user-avatar');
    
    const desktopAuthName = document.getElementById('auth-desktop-name');
    const desktopAuthAvatar = document.getElementById('auth-desktop-avatar');

    if (currentUser) {
        // Mobile UI
        if (authUserName) authUserName.textContent = currentUser.name;
        if (authUserAvatar) {
            authUserAvatar.innerHTML = `<span class="text-xs font-black text-white">${currentUser.name.charAt(0)}</span>`;
            authUserAvatar.classList.add('bg-white/20');
            authUserAvatar.classList.remove('bg-zinc-800', 'text-zinc-400');
        }
        
        // Desktop UI
        if (desktopAuthName) desktopAuthName.textContent = 'Account';
        if (desktopAuthAvatar) {
            desktopAuthAvatar.innerHTML = `<span class="text-[10px] font-bold text-white">${currentUser.name.charAt(0)}</span>`;
            desktopAuthAvatar.classList.add('bg-primary');
            desktopAuthAvatar.classList.remove('bg-zinc-800', 'text-zinc-400');
        }

        const loginToggleMobile = document.getElementById('login-toggle-mobile');
        if (loginToggleMobile) {
            loginToggleMobile.onclick = openAccount;
        }

        const authToggleDesktop = document.getElementById('auth-toggle-desktop');
        if (authToggleDesktop) {
            authToggleDesktop.onclick = openAccount;
        }
    } else {
        // Mobile UI
        if (authUserName) authUserName.textContent = 'Login';
        if (authUserAvatar) {
            authUserAvatar.innerHTML = `<i data-lucide="user" class="w-4 h-4"></i>`;
            authUserAvatar.classList.remove('bg-white/20');
            authUserAvatar.classList.add('bg-white/20');
        }
        
        // Desktop UI
        if (desktopAuthName) desktopAuthName.textContent = 'Login';
        if (desktopAuthAvatar) {
            desktopAuthAvatar.innerHTML = `<i data-lucide="user" class="w-4 h-4"></i>`;
            desktopAuthAvatar.classList.remove('bg-primary');
            desktopAuthAvatar.classList.add('bg-zinc-800', 'text-zinc-400');
        }

        const loginToggleMobile = document.getElementById('login-toggle-mobile');
        if (loginToggleMobile) {
            loginToggleMobile.onclick = openLogin;
        }

        const authToggleDesktop = document.getElementById('auth-toggle-desktop');
        if (authToggleDesktop) {
            authToggleDesktop.onclick = openLogin;
        }
        safeCreateIcons();
    }
}

function openAccount() {
    const modal = document.getElementById('account-modal');
    if (!modal) return;
    
    const nameDisplay = document.getElementById('account-name-display');
    const emailDisplay = document.getElementById('account-email-display');
    const avatarLarge = document.getElementById('account-avatar-large');
    const orderCount = document.getElementById('account-order-count');

    const editName = document.getElementById('edit-account-name');
    const editPhone = document.getElementById('edit-account-phone');

    if (currentUser) {
        if (nameDisplay) nameDisplay.textContent = currentUser.name;
        if (emailDisplay) emailDisplay.textContent = currentUser.phone || '';
        if (avatarLarge) avatarLarge.textContent = currentUser.name.charAt(0);
        if (orderCount) orderCount.textContent = orders.length;
        
        if (editName) editName.value = currentUser.name || '';
        if (editPhone) editPhone.value = currentUser.phone || '';

        renderAccountOrders();
    }

    modal.classList.remove('hidden');
}

async function renderAccountOrders() {
    const container = document.getElementById('account-orders-list');
    if (!container || !currentUser) return;

    // Try to fetch fresh orders from API for current user only
    try {
        const phoneParam = currentUser.phone;
        if (phoneParam) {
            const res = await fetch(`/api/orders?phone=${encodeURIComponent(phoneParam)}`);
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data)) {
                    orders = data;
                    localStorage.setItem('orders', JSON.stringify(orders));
                    
                    // Update order count display
                    const orderCount = document.getElementById('account-order-count');
                    if (orderCount) orderCount.textContent = orders.length;
                }
            }
        }
    } catch (e) {
        console.warn('Failed to fetch fresh orders for account modal:', e);
    }

    if (orders.length === 0) {
        container.innerHTML = '<p class="text-center text-zinc-500 py-10 text-sm">No orders yet.</p>';
        return;
    }

    container.innerHTML = [...orders].reverse().map(order => `
        <div class="bg-zinc-900/50 border border-white/5 rounded-2xl p-4 mb-3">
            <div class="flex justify-between items-start mb-2">
                <div>
                    <p class="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Order #${order.id.toString().slice(-6)}</p>
                    <p class="text-xs text-zinc-400">${new Date(order.date).toLocaleDateString()}</p>
                </div>
                <span class="px-2 py-0.5 bg-primary/20 text-primary text-[8px] font-black uppercase tracking-widest rounded-full border border-primary/30">
                    ${order.status}
                </span>
            </div>
            <div class="flex justify-between items-center">
                <p class="text-xs text-zinc-300">${order.items.length} Items</p>
                <p class="font-black text-sm">Tk ${order.total}</p>
            </div>
        </div>
    `).join('');
}

function closeAccount() {
    const modal = document.getElementById('account-modal');
    if (modal) modal.classList.add('hidden');
}

function handleAccountEdit(e) {
    e.preventDefault();
    if (!currentUser) return;

    const newName = document.getElementById('edit-account-name').value;
    const newPhone = document.getElementById('edit-account-phone').value;
    const newPassword = document.getElementById('edit-account-password').value;

    // Update user in users array
    const userIndex = users.findIndex(u => u.phone === currentUser.phone);
    if (userIndex !== -1) {
        users[userIndex].name = newName;
        users[userIndex].phone = newPhone;
        if (newPassword) {
            users[userIndex].password = newPassword;
        }
        localStorage.setItem('easysub_users', JSON.stringify(users));
        
        // Update current user
        currentUser = users[userIndex];
        localStorage.setItem('easysub_current_user', JSON.stringify(currentUser));
        
        // Sync with API
        fetch('/api/users', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: currentUser.id, phone: currentUser.phone, name: newName, password: newPassword })
        }).catch(e => console.warn('User sync failed:', e));
        
        updateAuthUI();
        openAccount(); // Refresh modal data
        showToast('Account updated successfully!');
        
        // Clear password field
        document.getElementById('edit-account-password').value = '';
    }
}

// --- Filter Logic ---
function openFilter() {
    const modal = document.getElementById('filter-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    setTimeout(() => {
        const inner = modal.querySelector('.transform');
        if (inner) inner.classList.remove('translate-x-full');
    }, 10);
}

function closeFilter() {
    const modal = document.getElementById('filter-modal');
    if (!modal) return;
    const inner = modal.querySelector('.transform');
    if (inner) inner.classList.add('translate-x-full');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
}

function resetFilters() {
    const minEl = document.getElementById('min-price');
    const maxEl = document.getElementById('max-price');
    
    if (minEl) minEl.value = '';
    if (maxEl) maxEl.value = '';
    
    filterState.minPrice = null;
    filterState.maxPrice = null;
    filterState.category = null;
    currentSort = null;
    
    document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('border-primary', 'bg-primary/10'));
    
    renderProducts(selectedCategory);
    closeFilter();
}

function applyFilters() {
    const minEl = document.getElementById('min-price');
    const maxEl = document.getElementById('max-price');
    
    const min = minEl ? minEl.value : '';
    const max = maxEl ? maxEl.value : '';
    
    filterState.minPrice = min ? parseInt(min) : null;
    filterState.maxPrice = max ? parseInt(max) : null;
    
    renderProducts(selectedCategory);
    closeFilter();
}

// --- Navigation & UI Helpers ---
function showCheckout() {
    if (cart.length === 0) {
        showToast('Your cart is empty!', 'error');
        return;
    }
    
    window.history.pushState({}, '', '/checkout');
    handleRouting();
    closeCart();

    // Task 4 — InitiateCheckout Event
    if (typeof fbq !== 'undefined') {
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        fbq('track', 'InitiateCheckout', {
            currency: 'BDT',
            value: totalPrice,
            num_items: totalCount
        });
    }
}

function showHome() {
    window.history.pushState({}, '', '/');
    handleRouting();
}

function scrollToProducts() {
    const products = document.getElementById('products');
    if (products) products.scrollIntoView({ behavior: 'smooth' });
}

function openCart() {
    const sidebar = document.getElementById('cart-sidebar');
    if (!sidebar) return;
    sidebar.classList.remove('hidden');
    setTimeout(() => {
        const inner = sidebar.querySelector('.transform');
        if (inner) inner.classList.remove('translate-x-full');
    }, 10);
}

function closeCart() {
    const sidebar = document.getElementById('cart-sidebar');
    if (!sidebar) return;
    const inner = sidebar.querySelector('.transform');
    if (inner) inner.classList.add('translate-x-full');
    setTimeout(() => {
        sidebar.classList.add('hidden');
    }, 300);
}

function openMenu() {
    const menu = document.getElementById('mobile-menu');
    if (!menu) return;
    menu.classList.remove('hidden');
    setTimeout(() => {
        const inner = menu.querySelector('.transform');
        if (inner) inner.classList.remove('-translate-x-full');
    }, 10);
}

function closeMenu() {
    const menu = document.getElementById('mobile-menu');
    if (!menu) return;
    const inner = menu.querySelector('.transform');
    if (inner) inner.classList.add('-translate-x-full');
    setTimeout(() => {
        menu.classList.add('hidden');
    }, 300);
}

function openSearch() {
    const overlay = document.getElementById('search-overlay');
    if (overlay) {
        overlay.classList.remove('hidden');
        const input = document.getElementById('search-input');
        if (input) {
            input.value = '';
            input.focus();
        }
        handleSearch('');
    }
}

function closeSearch() {
    const overlay = document.getElementById('search-overlay');
    if (overlay) overlay.classList.add('hidden');
}

function handleSearch(query) {
    const resultsContainer = document.getElementById('search-results');
    if (!resultsContainer) return;

    if (!query) {
        resultsContainer.innerHTML = '<p class="text-zinc-500 text-sm italic col-span-2 text-center py-8">Start typing to search...</p>';
        return;
    }

    const filtered = PRODUCTS.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) || 
        (p.description && p.description.toLowerCase().includes(query.toLowerCase())) ||
        (p.category && p.category.toLowerCase().includes(query.toLowerCase()))
    ).slice(0, 8); // increased limit to 8

    if (filtered.length === 0) {
        resultsContainer.innerHTML = '<p class="text-zinc-500 text-sm italic col-span-2 text-center py-8">No results found for "' + query + '"</p>';
        return;
    }

    resultsContainer.innerHTML = filtered.map(product => `
        <a href="/product/${product.slug || product.id}" class="flex items-center gap-4 p-4 bg-zinc-900 border border-zinc-800 rounded-2xl hover:border-primary transition-all group animate-fade-in" onclick="closeSearch(); incrementViewCount('${product.id}')">
            <img src="${product.image}" class="w-16 h-16 object-cover rounded-xl" alt="${product.name}" loading="lazy" decoding="async">
            <div class="flex-1 min-w-0">
                <p class="text-xs text-primary font-bold uppercase tracking-widest mb-1">${product.category}</p>
                <p class="text-sm font-bold truncate group-hover:text-white text-zinc-300 transition-colors">${product.name}</p>
                <p class="text-[10px] font-black text-white mt-1 uppercase tracking-widest">Tk ${product.price}</p>
            </div>
            <i data-lucide="arrow-right" class="w-4 h-4 text-zinc-500 group-hover:translate-x-1 group-hover:text-primary transition-all"></i>
        </a>
    `).join('');
    
    if (window.lucide) lucide.createIcons();
}

function openStatus() {
    renderOrders();
    const modal = document.getElementById('status-modal');
    if (modal) modal.classList.remove('hidden');
}

function closeStatus() {
    const modal = document.getElementById('status-modal');
    if (modal) modal.classList.add('hidden');
}

function renderOrders() {
    if (!orderListContainer) return;
    if (orders.length === 0) {
        if (orderListContainer) {
            orderListContainer.innerHTML = '<p class="text-center text-zinc-500 py-10">No orders found.</p>';
        }
        return;
    }
    if (orderListContainer) {
        orderListContainer.innerHTML = orders.map(order => `
            <div class="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl">
                <div class="flex justify-between items-start mb-4">
                    <div>
                        <p class="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">Order #${order.id}</p>
                        <p class="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">${order.date}</p>
                    </div>
                    <span class="px-3 py-1 bg-emerald-900/30 text-emerald-400 text-[8px] font-bold uppercase tracking-widest rounded-full border border-emerald-900/50">Confirmed</span>
                </div>
                <div class="space-y-2 mb-4">
                    ${order.items.map(item => `<p class="text-xs text-zinc-400">${item.name} x${item.quantity}</p>`).join('')}
                </div>
                <div class="flex justify-between items-end">
                    <div>
                        ${order.tip > 0 ? `<p class="text-[10px] text-zinc-500 mb-1">Includes Tk ${order.tip} tip</p>` : ''}
                        <p class="text-lg font-black">Total: Tk ${order.total}</p>
                    </div>
                </div>
            </div>
        `).join('');
    }
    safeCreateIcons();
}

// --- Event Listeners ---
function setupEventListeners() {
    // Header Scroll
    window.addEventListener('scroll', () => {
        const header = document.getElementById('main-header');
        if (!header) return;
        if (window.scrollY > 20) {
            header.classList.add('bg-black/95', 'backdrop-blur-md', 'py-3', 'border-b', 'border-zinc-800', 'shadow-2xl');
            header.classList.remove('py-4', 'border-zinc-900');
        } else {
            header.classList.remove('bg-black/95', 'backdrop-blur-md', 'py-3', 'border-b', 'border-zinc-800', 'shadow-2xl');
            header.classList.add('py-4', 'border-zinc-900');
        }
    });

    // Toggles
    safeSetClick('menu-toggle', openMenu);
    document.querySelectorAll('.menu-close').forEach(el => el.onclick = closeMenu);
    
    safeSetClick('search-toggle-mobile', openSearch);
    safeSetClick('search-close', closeSearch);
    if (document.getElementById('search-input')) {
        document.getElementById('search-input').oninput = (e) => handleSearch(e.target.value);
    }

    safeSetClick('cart-toggle', openCart);
    document.querySelectorAll('.cart-close').forEach(el => el.onclick = closeCart);
    
    safeSetClick('status-toggle-mobile', openStatus);
    document.querySelectorAll('.status-close').forEach(el => el.onclick = closeStatus);

    safeSetClick('login-toggle', openLogin);
    safeSetClick('login-toggle-mobile', openLogin);
    document.querySelectorAll('.login-close').forEach(el => el.onclick = closeLogin);
    safeSetClick('auth-switch-btn', toggleAuthMode);
    safeSetSubmit('auth-form', handleAuth);

    safeSetClick('filter-toggle', openFilter);
    document.querySelectorAll('.filter-close').forEach(el => el.onclick = closeFilter);
    safeSetClick('apply-filters', applyFilters);
    safeSetClick('reset-filters', resetFilters);
    
    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.onclick = () => {
            currentSort = btn.getAttribute('data-sort');
            document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('border-primary', 'bg-primary/10'));
            btn.classList.add('border-primary', 'bg-primary/10');
        };
    });

    // Slider
    // safeSetClick('next-slide', nextSlide);
    safeSetClick('prev-slide', prevSlide);

    safeSetClick('logout-btn', () => {
        logout();
        closeAccount();
    });
    document.querySelectorAll('.account-close').forEach(el => el.onclick = closeAccount);
    safeSetSubmit('account-edit-form', handleAccountEdit);

    // Checkout
    safeSetClick('go-to-checkout', showCheckout);
    safeSetClick('back-to-home', showHome);
    safeSetSubmit('checkout-form', handleCheckout);

    // Back to Top functionality
    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.classList.remove('opacity-0', 'translate-y-10', 'pointer-events-none');
            } else {
                backToTopBtn.classList.add('opacity-0', 'translate-y-10', 'pointer-events-none');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// Facebook Pixel & Abandoned Checkout Logic
let abandonedTimer;
document.addEventListener('blur', function(e) {
    if (e.target && e.target.id === 'customer-contact') {
        const val = e.target.value.trim();
        if (val && typeof fbq !== 'undefined') {
            fbq('init', '338839607484397257', {
               ph: val
            });
            fbq('track', 'AddPaymentInfo');
            
            // Abandoned Checkout tracking
            const subTotal = typeof cart !== 'undefined' ? cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) : 0;
            localStorage.setItem('checkout_abandoned_candidate', JSON.stringify({
                time: Date.now(),
                contact: val,
                cart: typeof cart !== 'undefined' ? cart : [],
                total: subTotal
            }));
        }
    }
}, true);

function checkAbandonedCheckouts() {
    try {
        const candidateStr = localStorage.getItem('checkout_abandoned_candidate');
        if (candidateStr) {
            const candidate = JSON.parse(candidateStr);
            if (Date.now() - candidate.time > 30 * 60 * 1000) { // 30 mins
                fireAbandonedCheckout(candidate);
                localStorage.removeItem('checkout_abandoned_candidate');
            }
        }
    } catch(e) {}
}

async function fireAbandonedCheckout(candidate) {
    if (window.orderPlacedSuccessfully) return;
    try {
        let phone = candidate.contact;

        const newOrder = {
            date: new Date(candidate.time).toISOString(),
            abandoned_at: new Date().toISOString(),
            items: candidate.cart.map(item => ({ id: item.id, name: item.name, quantity: item.quantity, price: item.price })),
            total: candidate.total,
            status: 'Abandoned',
            paymentMethod: 'Not Selected',
            customer: {
                name: 'Abandoned',
                phone: phone
            }
        };

        await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newOrder)
        });

        if (typeof fbq !== 'undefined') {
            fbq('trackCustom', 'AbandonedCheckout', {
                ph: phone || undefined
            });
        }
    } catch(e) { console.warn(e); }
}

checkAbandonedCheckouts();
setInterval(checkAbandonedCheckouts, 60000); // Check every minute

// --- Version Management ---
async function checkAppVersion() {
    const CURRENT_VERSION = "1.0"; // Hardcoded initial version, will be updated by build process if needed
    const LOCAL_VERSION_KEY = 'easysub_version';
    const DEVICE_ID_KEY = 'easysub_device_id';
    const DISMISS_KEY = 'easysub_update_dismissed';

    // 1. Generate or retrieve device ID
    let deviceId = localStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) {
        try {
            deviceId = (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : Math.random().toString(36).substring(2) + Date.now().toString(36);
        } catch (e) {
            deviceId = Math.random().toString(36).substring(2) + Date.now().toString(36);
        }
        localStorage.setItem(DEVICE_ID_KEY, deviceId);
    }

    // 2. Get current local version from storage or use current
    let localVersion = localStorage.getItem(LOCAL_VERSION_KEY) || CURRENT_VERSION;
    localStorage.setItem(LOCAL_VERSION_KEY, localVersion);

    const deviceType = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop';

    try {
        // 3. Fetch latest version from Supabase
        const verRes = await fetch('/api/app-versions/latest');
        const latestInfo = await verRes.json();
        const latestVersion = latestInfo.version;

        // 4. Update device session
        await fetch('/api/device-sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id: deviceId,
                version: localVersion,
                device_type: deviceType
            })
        });

        // 5. Compare versions
        if (localVersion !== latestVersion) {
            // Check if dismissed within 1 hour
            const dismissTime = localStorage.getItem(DISMISS_KEY);
            if (dismissTime && (Date.now() - parseInt(dismissTime)) < 3600000) {
                return; // Still within 1h grace period
            }
            showUpdatePopup(latestVersion);
        }
    } catch (e) {
        console.warn('Version check failed:', e);
    }
}

function showUpdatePopup(newVersion) {
    if (document.getElementById('update-popup')) return;

    const popup = document.createElement('div');
    popup.id = 'update-popup';
    popup.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] w-[90%] max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-2xl animate-fade-in-up';
    popup.innerHTML = `
        <div class="flex items-start gap-4">
            <div class="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center shrink-0">
                <i data-lucide="refresh-cw" class="w-6 h-6 text-green-500 animate-spin-slow"></i>
            </div>
            <div class="flex-1 min-w-0">
                <h4 class="text-white font-bold text-base leading-tight">নতুন আপডেট পাওয়া গেছে! (v${newVersion})</h4>
                <p class="text-zinc-400 text-xs mt-1">সেরা অভিজ্ঞতার জন্য পেজ আপডেট করুন</p>
            </div>
        </div>
        <div class="grid grid-cols-2 gap-3 mt-6">
            <button id="dismiss-update" class="py-3 bg-zinc-800 text-zinc-400 text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-zinc-750 transition-colors">
                পরে
            </button>
            <button id="confirm-update" class="py-3 bg-green-600 text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-green-700 transition-all shadow-lg shadow-green-600/20">
                এখনই আপডেট
            </button>
        </div>
    `;

    document.body.appendChild(popup);
    if (typeof lucide !== 'undefined') lucide.createIcons();

    document.getElementById('dismiss-update').onclick = () => {
        localStorage.setItem('easysub_update_dismissed', Date.now().toString());
        popup.remove();
    };

    document.getElementById('confirm-update').onclick = async () => {
        const btn = document.getElementById('confirm-update');
        btn.disabled = true;
        btn.innerHTML = '<span class="flex items-center gap-2">আপডেট হচ্ছে...</span>';

        const authData = localStorage.getItem('user');
        const deviceId = localStorage.getItem('easysub_device_id');
        
        localStorage.clear();
        
        if (authData) localStorage.setItem('user', authData);
        if (deviceId) localStorage.setItem('easysub_device_id', deviceId);

        try {
            const verRes = await fetch('/api/app-versions/latest');
            const latestInfo = await verRes.json();
            localStorage.setItem('easysub_version', latestInfo.version);
            
            await fetch('/api/device-sessions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: deviceId,
                    version: latestInfo.version,
                    device_type: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop'
                })
            });
        } catch (e) {}

        window.location.reload(true);
    };
}
