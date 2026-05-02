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

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let users = JSON.parse(localStorage.getItem('easysub_users')) || [];
let currentUser = JSON.parse(localStorage.getItem('easysub_current_user')) || null;
let currentSlide = 0;
let selectedCategory = null;
let selectedPaymentMethod = null;
let currentSort = null;
let filterState = { minPrice: null, maxPrice: null, category: null };
let sliderInterval;
let isSignUp = false;

// --- DOM Elements ---
let heroSlider, sliderDots, productGrid, topPicksGrid, faqContainer, cartItemsContainer, cartCountElements, cartTotalElement, checkoutItemsContainer, checkoutTotalElement, orderListContainer;

// --- Initialization ---
document.addEventListener('DOMContentLoaded', initApp);

async function initApp() {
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

    safeCreateIcons();
    renderSlider();
    renderFAQs();
    updateCartUI();
    updateAuthUI();
    renderCheckoutSummary();
    setupEventListeners();
    populateCategoryFilter();
    setupNewsletter();
}

function setupNewsletter() {
    const btn = document.getElementById('newsletter-btn');
    const input = document.getElementById('newsletter-email');
    if (!btn || !input) return;

    btn.addEventListener('click', async () => {
        const email = input.value.trim();
        if (!email) {
            showToast('Please enter your email', 'error');
            return;
        }

        try {
            const newUser = { 
                name: 'Newsletter', 
                email: email, 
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

function populateCategoryFilter() {
    const filterSelect = document.getElementById('category-filter');
    if (!filterSelect) return;
    
    filterSelect.innerHTML = '<option value="">All Categories</option>' + 
        CATEGORIES.map(cat => `<option value="${cat.name}">${cat.name}</option>`).join('');
}

let fb; // Firebase instance

async function initData() {
    // Load from localStorage immediately
    const savedSlider = JSON.parse(localStorage.getItem('slider'));
    if (savedSlider && savedSlider.length > 0) {
        SLIDER_POSTERS = savedSlider;
        renderSlider(); // Render immediately
    }

    try {
        // Optimized: Only fetch slider and products, defer orders
        const requests = [
            fetch('/api/products?t=' + Date.now()),
            fetch('/api/categories?t=' + Date.now()),
            fetch('/api/slider?t=' + Date.now())
        ];
        
        const [prodRes, catRes, sliderRes] = await Promise.all(requests);

        if (prodRes.ok) {
            const data = await prodRes.json();
            if (Array.isArray(data)) {
                PRODUCTS = data;
                localStorage.setItem('products', JSON.stringify(PRODUCTS));
            }
        }

        if (catRes.ok) {
            const data = await catRes.json();
            if (Array.isArray(data)) {
                CATEGORIES = data;
                localStorage.setItem('categories', JSON.stringify(CATEGORIES));
            }
        }

        if (sliderRes.ok) {
            const data = await sliderRes.json();
            if (Array.isArray(data)) {
                SLIDER_POSTERS = data;
                localStorage.setItem('slider', JSON.stringify(SLIDER_POSTERS));
                renderSlider();
            }
        }
        
        // Fetch orders ONLY if user is logged in
        if (currentUser && currentUser.email) {
            try {
                const orderRes = await fetch(`/api/orders?email=${encodeURIComponent(currentUser.email)}`);
                if (orderRes.ok) {
                    const data = await orderRes.json();
                    if (Array.isArray(data)) {
                        orders = data;
                        localStorage.setItem('orders', JSON.stringify(orders));
                    }
                }
            } catch (err) {
                console.warn('Orders fetch failed:', err);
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

    renderCategories();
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
            <img src="${slide.url}" class="w-full h-full object-cover" alt="Slide ${index + 1}" loading="lazy">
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
            <div class="product-card bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 hover:shadow-2xl hover:shadow-white/5 transition-all duration-500 group relative flex flex-col h-full active:scale-[0.98]">
                <a href="/product/${product.slug || product.id}" class="absolute inset-0 z-10" onclick="incrementViewCount('${product.id}');"></a>
                
                <!-- Image Section -->
                <div class="relative aspect-square overflow-hidden bg-zinc-900">
                    <img src="${product.image}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out max-h-48 md:max-h-full" alt="${product.name}" loading="lazy" width="400" height="400">
                    ${product.badge ? `<div class="absolute top-3 left-3 px-2 py-0.5 bg-primary text-white text-[10px] font-bold uppercase tracking-wider rounded z-20">${product.badge}</div>` : ''}
                </div>
                
                <!-- Decorative Divider -->
                <div class="h-[2px] w-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:via-primary/50 transition-colors duration-500"></div>
                
                <!-- Content Section -->
                <div class="p-5 flex flex-col flex-grow relative z-20 text-center">
                    <!-- Title -->
                    <div class="flex-grow mb-2">
                        <h3 class="text-sm font-medium text-zinc-300 group-hover:text-white transition-colors duration-300 leading-snug">${product.name}</h3>
                    </div>
                    
                    <!-- Price -->
                    <div class="flex items-center justify-center gap-2 mb-5">
                        ${oldPrice > lowestPrice ? `<span class="text-xs text-zinc-500 line-through">Tk ${oldPrice}</span>` : ''}
                        <span class="text-sm font-bold text-white">Tk ${lowestPrice}</span>
                    </div>
                    
                    <!-- Button -->
                    <div class="relative z-30 mt-auto">
                        <button class="w-full py-2.5 bg-transparent border border-white/20 text-zinc-300 text-xs font-medium tracking-wide rounded-lg group-hover:bg-white group-hover:text-black group-hover:border-white transition-all duration-300" onclick="event.preventDefault(); addToCart('${product.id}'); incrementViewCount('${product.id}');">
                            Add to Cart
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
        if (currentSort === 'high') filtered.sort((a, b) => b.price - a.price);

        productGrid.innerHTML = filtered.map(generateProductHTML).join('');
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
                <div class="h-full flex flex-col items-center justify-center text-zinc-500 gap-4">
                    <i data-lucide="shopping-bag" class="w-16 h-16 opacity-20"></i>
                    <p>Your cart is empty</p>
                    <button class="px-6 py-2 bg-primary text-white font-bold rounded-full text-sm hover:bg-blue-700 transition-colors cart-close">Start Shopping</button>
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
                            <img src="${item.image}" class="w-full h-full object-cover" alt="${item.name}" loading="lazy" width="64" height="64">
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

let currentTip = 0;
let tipPercentage = 0;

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
    const contactEl = document.getElementById('customer-contact');
    const contact = contactEl ? contactEl.value.trim() : '';
    const isEmail = contact.includes('@');
    
    const isNewUser = !currentUser || (orders.filter(o => {
        if (!o.customer) return false;
        if (isEmail) return o.customer.email === contact;
        return o.customer.phone === contact || o.customer.whatsapp === contact;
    }).length === 0);
    
    if ((createAccountCheckbox && createAccountCheckbox.checked) || (currentUser && isNewUser)) {
        discount = Math.round(subTotal * 0.10);
        if (discountRow) discountRow.classList.remove('hidden');
        if (discountEl) discountEl.textContent = `- Tk ${discount}`;
    } else {
        if (discountRow) discountRow.classList.add('hidden');
    }

    const discountedSubtotal = subTotal - discount;

    // Calculate tip amounts for buttons based on discounted price
    const tip10 = Math.round(discountedSubtotal * 0.10);
    const tip15 = Math.round(discountedSubtotal * 0.15);
    const tip20 = Math.round(discountedSubtotal * 0.20);
    
    const tip10El = document.querySelector('.tip-amount-10');
    const tip15El = document.querySelector('.tip-amount-15');
    const tip20El = document.querySelector('.tip-amount-20');
    
    if (tip10El) tip10El.textContent = `Tk ${tip10}`;
    if (tip15El) tip15El.textContent = `Tk ${tip15}`;
    if (tip20El) tip20El.textContent = `Tk ${tip20}`;

    if (tipPercentage > 0) {
        currentTip = Math.round(discountedSubtotal * (tipPercentage / 100));
    }

    const totalPrice = discountedSubtotal + currentTip;

    if (checkoutTotalElement) {
        checkoutTotalElement.textContent = `Tk ${totalPrice}`;
    }
    
    if (checkoutItemsContainer) {
        checkoutItemsContainer.innerHTML = cart.map(item => `
            <div class="flex justify-between items-center py-4 border-b border-white/5 last:border-0">
                <div class="flex items-center gap-4">
                    <div class="w-14 h-14 bg-zinc-800 rounded-2xl overflow-hidden border border-white/10 flex-shrink-0">
                        <img src="${item.image}" class="w-full h-full object-cover" alt="${item.name}" loading="lazy" width="56" height="56">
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
        showToast('Please fill in your name and select a payment method.', 'error');
        return;
    }

    if (!contact) {
        showToast('Please provide your WhatsApp number or Email address.', 'error');
        return;
    }

    let phone = '';
    let email = '';
    if (contact.includes('@')) {
        email = contact;
    } else {
        phone = contact;
    }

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
    const isNewUser = !currentUser || (orders.filter(o => {
        if (!o.customer) return false;
        if (email) return o.customer.email === email;
        return o.customer.phone === phone || o.customer.whatsapp === phone;
    }).length === 0);
    
    if (createAccount || (currentUser && isNewUser)) {
        discount = Math.round(subTotal * 0.10);
    }

    const discountedSubtotal = subTotal - discount;
    const totalPrice = discountedSubtotal + currentTip;
    const orderId = 'ES' + Math.floor(Math.random() * 1000000);
    
    // Handle Account Creation
    if (createAccount) {
        try {
            const userRes = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name,
                    email,
                    phone,
                    password
                })
            });
            if (!userRes.ok) {
                const err = await userRes.json();
                throw new Error(err.error || 'Failed to create account');
            }
            // Auto login
            currentUser = { name, email, phone };
            localStorage.setItem('easysub_current_user', JSON.stringify(currentUser));
        } catch (err) {
            console.error('Account creation failed:', err);
            // Continue with order even if account creation fails? 
            // User said "account opening and checkout dutoy eksathe hoye jacce"
            // If it fails, maybe we should stop?
            showToast(err.message, 'error');
            if (submitBtn) {
                submitBtn.disabled = false;
                if (submitBtnText) submitBtnText.innerHTML = originalBtnContent;
                safeCreateIcons();
            }
            return;
        }
    }

    const newOrder = {
        id: orderId,
        date: new Date().toISOString(),
        items: cart.map(item => ({ id: item.id, name: item.name, quantity: item.quantity, price: item.price })),
        total: totalPrice,
        tip: currentTip,
        discount: discount,
        status: 'Confirmed',
        paymentMethod: last4 ? `${selectedPaymentMethod} - ${last4}` : selectedPaymentMethod,
        customer: {
            name: name,
            phone: phone,
            email: email,
            whatsapp: phone,
            last4: last4
        }
    };

    // Sync order to server instantly - WAIT for it
    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newOrder)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to sync order to server');
        }

        // Save to local storage only after successful server sync
        orders.unshift(newOrder);
        localStorage.setItem('orders', JSON.stringify(orders));

        // Open WhatsApp
        const shopNumber = '8801830036814';
        const orderDetails = cart.map(item => `- ${item.name} (x${item.quantity}): Tk ${item.price * item.quantity}`).join('\n');
        
        const message = `*Order Confirmation*\n\n` +
                        `Hello! I would like to place an order.\n\n` +
                        `*Order ID:* ${orderId}\n` +
                        `*Customer Info:*\n` +
                        `Name: ${name}\n` +
                        `${phone ? `WhatsApp: ${phone}\n` : ''}` +
                        `Email: ${email || 'N/A'}\n\n` +
                        `*Payment Info:*\n` +
                        `Method: ${selectedPaymentMethod.toUpperCase()}\n` +
                        `${last4 ? `Last 4 Digits: ${last4}\n` : ''}\n` +
                        `*Order Details:*\n` +
                        `${orderDetails}\n` +
                        `${discount > 0 ? `Discount (10%): - Tk ${discount}\n` : ''}` +
                        `${currentTip > 0 ? `Support Tip: Tk ${currentTip}\n` : ''}\n` +
                        `*Total Amount: Tk ${totalPrice}*\n\n` +
                        `Please confirm my order. Thank you!`;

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

    let email = identifier.includes('@') ? identifier : null;
    let phone = !identifier.includes('@') ? identifier : null;

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin mx-auto"></i>';
        safeCreateIcons();
    }

    try {
        if (isSignUp) {
            // Check if user already exists locally
            if (users.find(u => (u.email && u.email === identifier) || (u.phone && u.phone === identifier))) {
                showToast('User already exists!', 'error');
                return;
            }
            const newUser = { name, email, password, phone };
            
            // Sync to Supabase - WAIT for it
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || 'Failed to create account');
            }

            users.push(newUser);
            localStorage.setItem('easysub_users', JSON.stringify(users));
            currentUser = newUser;
            showToast(`Welcome, ${currentUser.name}!`);
        } else {
            // Login logic
            // First check local storage
            let user = users.find(u => ((u.email && u.email === identifier) || (u.phone && u.phone === identifier)) && u.password === password);
            
            // If not found locally, try to fetch from server
            if (!user) {
                const res = await fetch('/api/users');
                if (res.ok) {
                    const allUsers = await res.json();
                    user = allUsers.find(u => ((u.email && u.email === identifier) || (u.phone && u.phone === identifier)) && u.password === password);
                    if (user) {
                        // Update local storage
                        if (!users.find(u => u.email === user.email && u.phone === user.phone)) {
                            users.push(user);
                            localStorage.setItem('easysub_users', JSON.stringify(users));
                        }
                    }
                }
            }

            if (!user) {
                showToast('Invalid email/phone or password!', 'error');
                return;
            }
            currentUser = user;
            showToast(`Welcome back, ${currentUser.name}!`);
        }

        localStorage.setItem('easysub_current_user', JSON.stringify(currentUser));
        updateAuthUI();
        closeLogin();
    } catch (err) {
        console.error('Auth error:', err);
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
    const editEmail = document.getElementById('edit-account-email');
    const editPhone = document.getElementById('edit-account-phone');

    if (currentUser) {
        if (nameDisplay) nameDisplay.textContent = currentUser.name;
        if (emailDisplay) emailDisplay.textContent = currentUser.email || currentUser.phone || '';
        if (avatarLarge) avatarLarge.textContent = currentUser.name.charAt(0);
        if (orderCount) orderCount.textContent = orders.length;
        
        if (editName) editName.value = currentUser.name || '';
        if (editEmail) editEmail.value = currentUser.email || '';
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
        const emailParam = currentUser.email || currentUser.phone;
        if (emailParam) {
            const res = await fetch(`/api/orders?email=${encodeURIComponent(emailParam)}`);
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
    const newEmail = document.getElementById('edit-account-email').value;
    const newPhone = document.getElementById('edit-account-phone').value;
    const newPassword = document.getElementById('edit-account-password').value;

    // Update user in users array
    const userIndex = users.findIndex(u => u.email === currentUser.email);
    if (userIndex !== -1) {
        users[userIndex].name = newName;
        users[userIndex].email = newEmail;
        users[userIndex].phone = newPhone;
        if (newPassword) {
            users[userIndex].password = newPassword;
        }
        localStorage.setItem('easysub_users', JSON.stringify(users));
        
        // Update current user
        currentUser = users[userIndex];
        localStorage.setItem('easysub_current_user', JSON.stringify(currentUser));
        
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
    const categoryEl = document.getElementById('category-filter');
    
    if (minEl) minEl.value = '';
    if (maxEl) maxEl.value = '';
    if (categoryEl) categoryEl.value = '';
    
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
    const ratingEl = document.getElementById('min-rating');
    const categoryEl = document.getElementById('category-filter');
    
    const min = minEl ? minEl.value : '';
    const max = maxEl ? maxEl.value : '';
    const category = categoryEl ? categoryEl.value : '';
    
    filterState.minPrice = min ? parseInt(min) : null;
    filterState.maxPrice = max ? parseInt(max) : null;
    filterState.category = category ? category : null;
    
    renderProducts(selectedCategory);
    closeFilter();
}

// --- Navigation & UI Helpers ---
function showCheckout() {
    if (cart.length === 0) {
        showToast('Your cart is empty!', 'error');
        return;
    }
    
    // If we are not on checkout.html, redirect to it
    const path = window.location.pathname;
    if (!path.endsWith('checkout.html')) {
        window.location.href = '/checkout.html';
        return;
    }

    const mainView = document.getElementById('main-view');
    const checkoutView = document.getElementById('checkout-view');
    if (mainView) mainView.classList.add('hidden');
    if (checkoutView) checkoutView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    closeCart();
}

function showHome() {
    // If we are not on index.html, redirect to it
    if (window.location.pathname.includes('checkout.html') || 
        window.location.pathname.includes('about.html') || 
        window.location.pathname.includes('privacy.html') || 
        window.location.pathname.includes('terms.html') || 
        window.location.pathname.includes('shipping.html') || 
        window.location.pathname.includes('returns.html') ||
        window.location.pathname.includes('product')) {
        window.location.href = '/';
        return;
    }

    const mainView = document.getElementById('main-view');
    const checkoutView = document.getElementById('checkout-view');
    if (mainView) mainView.classList.remove('hidden');
    if (checkoutView) checkoutView.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
        (p.description && p.description.toLowerCase().includes(query.toLowerCase()))
    ).slice(0, 4);

    if (filtered.length === 0) {
        resultsContainer.innerHTML = '<p class="text-zinc-500 text-sm italic col-span-2 text-center py-8">No results found for "' + query + '"</p>';
        return;
    }

    resultsContainer.innerHTML = filtered.map(product => `
        <a href="/product/${product.slug || product.id}" class="flex items-center gap-4 p-4 bg-zinc-900 border border-zinc-800 rounded-2xl hover:border-primary transition-all group" onclick="closeSearch(); incrementViewCount('${product.id}')">
            <img src="${product.image}" class="w-16 h-16 object-cover rounded-xl" alt="${product.name}">
            <div class="flex-1 min-w-0">
                <p class="text-xs text-primary font-bold uppercase tracking-widest mb-1">${product.category}</p>
                <p class="text-sm font-bold truncate group-hover:text-primary transition-colors">${product.name}</p>
                <p class="text-[10px] font-black text-white mt-1 uppercase tracking-widest">Tk ${product.price}</p>
            </div>
            <i data-lucide="arrow-right" class="w-4 h-4 text-zinc-500 group-hover:translate-x-1 transition-transform"></i>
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
    const safeSetClick = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.onclick = fn;
    };

    const safeSetSubmit = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.onsubmit = fn;
    };

    const safeSetInput = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.oninput = fn;
    };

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

    // Tip Logic
    const tipCheckbox = document.getElementById('support-team-checkbox');
    const tipOptions = document.getElementById('tip-options');
    const tipBtns = document.querySelectorAll('.tip-btn');
    const customTipInput = document.getElementById('custom-tip');
    const createAccountCheckbox = document.getElementById('create-account-checkbox');
    const passwordField = document.getElementById('account-password-field');
    const contactInput = document.getElementById('customer-contact');

    if (contactInput) {
        contactInput.addEventListener('input', () => {
            renderCheckoutSummary();
        });
    }

    if (createAccountCheckbox) {
        createAccountCheckbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                if (passwordField) passwordField.classList.remove('hidden');
            } else {
                if (passwordField) passwordField.classList.add('hidden');
            }
            renderCheckoutSummary();
        });
    }

    if (tipCheckbox) {
        tipCheckbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                if (tipOptions) tipOptions.classList.remove('hidden');
                // Default to 10%
                tipPercentage = 10;
                tipBtns.forEach(b => b.classList.remove('border-primary', 'bg-primary/10'));
                const defaultBtn = document.querySelector('.tip-btn[data-tip="10"]');
                if (defaultBtn) defaultBtn.classList.add('border-primary', 'bg-primary/10');
                if (customTipInput) customTipInput.value = '';
            } else {
                if (tipOptions) tipOptions.classList.add('hidden');
                tipPercentage = 0;
                currentTip = 0;
                tipBtns.forEach(b => b.classList.remove('border-primary', 'bg-primary/10'));
                if (customTipInput) customTipInput.value = '';
            }
            renderCheckoutSummary();
        });
    }

    tipBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tipBtns.forEach(b => b.classList.remove('border-primary', 'bg-primary/10'));
            btn.classList.add('border-primary', 'bg-primary/10');
            tipPercentage = parseInt(btn.getAttribute('data-tip'));
            if (customTipInput) customTipInput.value = '';
            renderCheckoutSummary();
        });
    });

    if (customTipInput) {
        customTipInput.addEventListener('input', (e) => {
            tipBtns.forEach(b => b.classList.remove('border-primary', 'bg-primary/10'));
            tipPercentage = 0;
            currentTip = parseInt(e.target.value) || 0;
            renderCheckoutSummary();
        });
    }

    // Payment Methods
    document.querySelectorAll('.payment-method').forEach(method => {
        method.onclick = () => {
            selectedPaymentMethod = method.getAttribute('data-method');
            document.querySelectorAll('.payment-method').forEach(m => {
                m.classList.remove('border-primary', 'bg-primary/10');
                const dot = m.querySelector('.w-2');
                if (dot) dot.classList.add('hidden');
            });
            method.classList.add('border-primary', 'bg-primary/10');
            const dot = method.querySelector('.w-2');
            if (dot) dot.classList.remove('hidden');
            
            const details = document.getElementById('payment-details');
            const instructions = document.getElementById('payment-instructions');
            const whatsappContainer = document.getElementById('whatsapp-number-container');
            const submitBtnText = document.getElementById('submit-btn-text');
            const contactInput = document.getElementById('customer-contact');
            
            if (selectedPaymentMethod === 'whatsapp') {
                if (details) details.classList.add('hidden');
                if (whatsappContainer) whatsappContainer.classList.add('hidden');
                if (contactInput) contactInput.required = false;
                if (submitBtnText) {
                    submitBtnText.innerHTML = `Place Order via WhatsApp <i data-lucide="arrow-right" class="w-5 h-5 group-hover:translate-x-1 transition-transform"></i>`;
                    safeCreateIcons();
                }
            } else {
                if (details) details.classList.remove('hidden');
                if (instructions) {
                    let methodLabel = '';
                    let methodNumber = '';
                    let methodType = '';
                    let methodNote = '';
                    
                    if (selectedPaymentMethod === 'bkash') {
                        methodLabel = 'বিকাশ';
                        methodNumber = '01777340675';
                        methodType = 'Make Payment';
                        methodNote = 'পেমেন্ট অপশন ব্যবহার করুন। (Send Money না)';
                    } else if (selectedPaymentMethod === 'nagad') {
                        methodLabel = 'নগদ';
                        methodNumber = '01634350957';
                        methodType = 'সেন্ড মানি';
                    } else if (selectedPaymentMethod === 'rocket') {
                        methodLabel = 'রকেট';
                        methodNumber = '01830036814'; // Defaulting to this as not provided for rocket specifically in prompt but used in old code
                        methodType = 'সেন্ড মানি';
                    }
                    
                    instructions.innerHTML = `
                        <div class="p-4 bg-primary/5 border border-primary/10 rounded-2xl mb-4">
                            <div class="flex items-center gap-3 mb-3">
                                <div class="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shadow-inner">
                                    <i data-lucide="info" class="w-5 h-5 text-primary"></i>
                                </div>
                                <div>
                                    <p class="text-sm font-black text-white uppercase tracking-tighter">${methodLabel} পেমেন্ট</p>
                                    <p class="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">${methodType} নির্দেশাবলী</p>
                                </div>
                            </div>
                            <div class="space-y-3">
                                <p class="text-xs text-zinc-400 leading-relaxed">
                                    অর্ডার কনফার্ম করতে অনুগ্রহ করে নিচের নম্বরে <span class="text-primary font-bold">${methodType}</span> করুন। পেমেন্ট শেষে স্ক্রিনশট এবং পেমেন্ট নম্বরের শেষ ৪টি ডিজিট দিন।
                                </p>
                                ${methodNote ? `<p class="text-[11px] text-red-400 font-bold bg-red-400/10 p-2 rounded-lg border border-red-400/20">${methodNote}</p>` : ''}
                                <div class="bg-black/40 p-4 rounded-xl border border-zinc-800 flex items-center justify-between group cursor-pointer hover:border-primary transition-colors" onclick="navigator.clipboard.writeText('${methodNumber}'); showToast('Number copied!', 'success')">
                                    <div>
                                        <p class="text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1">${methodLabel} নম্বর (${methodType})</p>
                                        <p class="text-xl font-black text-white tracking-widest">${methodNumber}</p>
                                    </div>
                                    <div class="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center group-hover:bg-primary transition-colors">
                                        <i data-lucide="copy" class="w-4 h-4 text-zinc-400 group-hover:text-white"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                    safeCreateIcons();
                }
                if (whatsappContainer) whatsappContainer.classList.remove('hidden');
                if (contactInput) contactInput.required = true;
                if (submitBtnText) {
                    submitBtnText.innerHTML = `Place Order <i data-lucide="arrow-right" class="w-5 h-5 group-hover:translate-x-1 transition-transform"></i>`;
                    safeCreateIcons();
                }
            }
        };
    });
}
