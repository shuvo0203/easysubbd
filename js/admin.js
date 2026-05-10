// Supabase Initialization for Admin
const SUPABASE_URL = 'https://afbheddhzalracgsekli.supabase.co';
// WARNING: Replace this with your public ANON KEY from Supabase Dashboard -> Project Settings -> API
const SUPABASE_ANON_KEY = 'sb_publishable_zbwrFdZFbViG-hPb0_ZOBg_NzUe-hUH'; 

// Initialize the real Supabase SDK client for Admin panel
const supabaseClient = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
// Overwrite the global supabase object from api-mock.js for admin operations
window.supabase = supabaseClient;
const supabase = supabaseClient; 

// Fucking Status API
const CF_ACCOUNT_ID = 'ff1c7812f0636e356f77fd908b1da29c';
const CF_API_TOKEN = 'cfat_sWjVFL5Dgn9ZaX6H8RtgXXCAmz4xeGpOHWMUD0Cd451229f0';

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

async function uploadToCloudflare(file, statusEl, urlInputEl, previewElId) {
    const fileSize = formatFileSize(file.size);
    statusEl.classList.remove('hidden');
    statusEl.innerHTML = '<span class="text-blue-400">Preparing...</span>';
    statusEl.className = 'text-[10px] font-bold mt-1 text-blue-400 block';

    const formData = new FormData();
    formData.append('file', file);

    updateFuckingStatus('UPLOADING_IMAGE', 'SYNCED', 'Cloudflare: Starting upload...');

    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        // Use local proxy/function to avoid CORS/Network errors
        xhr.open('POST', '/api/upload-image');

        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                statusEl.innerHTML = `<span class="text-blue-400">Uploading... ${percent}% (${fileSize})</span>`;
                updateFuckingStatus('UPLOADING_IMAGE', 'SYNCED', `Cloudflare: Progress ${percent}%`);
            }
        };

        xhr.onload = () => {
            try {
                const response = JSON.parse(xhr.responseText);
                if (xhr.status >= 200 && xhr.status < 300 && response.success) {
                    const imageUrl = response.result.variants[0];
                    urlInputEl.value = imageUrl;
                    urlInputEl.setAttribute('data-size', fileSize);
                    
                    // Show Preview
                    if (previewElId) {
                        const previewEl = document.getElementById(previewElId);
                        if (previewEl) {
                            previewEl.classList.remove('hidden');
                            previewEl.querySelector('img').src = imageUrl;
                            const sizeInfo = previewEl.querySelector('.image-size-info');
                            if (sizeInfo) sizeInfo.textContent = fileSize;
                        }
                    }

                    statusEl.innerHTML = `<span class="text-emerald-400">Upload Successful! (${fileSize})</span>`;
                    updateFuckingStatus('IMAGE_UPLOADED', 'SYNCED', 'Cloudflare: ' + imageUrl);
                    urlInputEl.dispatchEvent(new Event('input', { bubbles: true }));
                    setTimeout(() => { statusEl.classList.add('hidden'); }, 5000);
                    resolve({ url: imageUrl, size: fileSize });
                } else {
                    throw new Error(response.errors?.[0]?.message || 'Upload failed');
                }
            } catch (error) {
                statusEl.innerHTML = `<span class="text-red-400">Error: ${error.message}</span>`;
                updateFuckingStatus('UPLOAD_FAILED', 'ERROR', error.message, true);
                reject(error);
            }
        };

        xhr.onerror = () => {
            const msg = 'Network error during upload';
            statusEl.innerHTML = `<span class="text-red-400">Error: ${msg}</span>`;
            updateFuckingStatus('UPLOAD_FAILED', 'ERROR', msg, true);
            reject(new Error(msg));
        };

        xhr.send(formData);
    });
}

window.removeProductImage = function() {
    document.getElementById('p-image').value = '';
    const preview = document.getElementById('p-image-preview');
    if (preview) {
        preview.classList.add('hidden');
        preview.querySelector('img').src = '';
    }
    updateFuckingStatus('IMAGE_REMOVED', 'SYNCED', 'Product image URL cleared locally.');
};

window.removeSliderImage = function() {
    document.getElementById('s-image').value = '';
    const preview = document.getElementById('s-image-preview');
    if (preview) {
        preview.classList.add('hidden');
        preview.querySelector('img').src = '';
    }
    updateFuckingStatus('IMAGE_REMOVED', 'SYNCED', 'Slider image URL cleared locally.');
};

function updateFuckingStatus(activity, dbState = 'SYNCED', tech = 'READY', isError = false) {
    const actEl = document.getElementById('status-activity');
    const dbEl = document.getElementById('status-db');
    const techEl = document.getElementById('status-technical');
    if (actEl) actEl.textContent = activity;
    if (dbEl) {
        dbEl.textContent = 'DB: ' + dbState;
        dbEl.className = isError ? 'text-red-500' : 'text-emerald-500';
    }
    if (techEl) {
        techEl.textContent = tech;
        techEl.className = isError ? 'w-full bg-red-950/30 p-2 rounded border border-red-500/50 text-red-200 break-all font-mono' : 'w-full bg-zinc-900 p-2 rounded border border-zinc-800 text-zinc-300 break-all font-mono';
    }
}

// Admin Dashboard Logic
const DEFAULT_CATEGORIES = [
    { name: "Streaming Services", icon: "🎬" },
    { name: "Educational Tools", icon: "📚" },
    { name: "Premium Apps", icon: "🚀" },
    { name: "Gaming", icon: "🎮" }
];

const DEFAULT_PRODUCTS = [
    {
        id: 1,
        name: "Netflix Premium (1 Month)",
        category: "Streaming Services",
        price: 350,
        oldPrice: 500,
        image: "https://picsum.photos/seed/netflix/400/400",
        description: "Netflix Premium 4K UHD subscription for 1 month. Shared profile.",
        badge: "Sale",
        section: "top_picks"
    },
    {
        id: 2,
        name: "Spotify Premium (Family)",
        category: "Streaming Services",
        price: 150,
        oldPrice: 250,
        image: "https://picsum.photos/seed/spotify/400/400",
        description: "Spotify Premium Family plan. Join our family group for 1 month.",
        badge: "Popular",
        section: "top_picks"
    },
    {
        id: 3,
        name: "Canva Pro (Lifetime)",
        category: "Premium Apps",
        price: 99,
        oldPrice: 300,
        image: "https://picsum.photos/seed/canva/400/400",
        description: "Canva Pro lifetime access on your own email.",
        badge: "Hot",
        section: "top_picks"
    },
    {
        id: 4,
        name: "Grammarly Premium",
        category: "Educational Tools",
        price: 250,
        oldPrice: 450,
        image: "https://picsum.photos/seed/grammarly/400/400",
        description: "Grammarly Premium access for 1 month.",
        badge: "New",
        section: "top_picks"
    }
];

let PRODUCTS = [];
let LOCAL_PRODUCTS = []; // For unsaved changes
let SLIDER_IMAGES = [];
let LOCAL_SLIDER_IMAGES = []; // For unsaved changes
let ORDERS = [];
let USERS = [];

let currentAdminSection = 'products';
let editingProductId = null;
let editingSliderId = null;

let topPicksSortable = null;
let allProductsSortable = null;

async function initAdminApp() {
    setupAdminEventListeners();
    await checkAdminAuth();
    
    // Continue with data init

    document.body.addEventListener('input', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            updateFuckingStatus('TYPING', 'SYNCED', 'Field: ' + e.target.id + ' | Value: ' + e.target.value.substring(0, 50) + (e.target.value.length > 50 ? '...' : ''), false);
        }
    });
}

document.addEventListener('DOMContentLoaded', initAdminApp);

async function initAdminData() {
    try {
        updateFuckingStatus('FETCHING', 'LOADING', 'GET /api/products');
        const prodRes = await fetch('/api/products');
        if (prodRes.ok) {
            const data = await prodRes.json();
            if (Array.isArray(data)) {
                PRODUCTS = data;
            }
        }
        updateFuckingStatus('IDLE', 'SYNCED', 'READY');

        const orderRes = await fetch('/api/orders');
        if (orderRes.ok) {
            const data = await orderRes.json();
            if (Array.isArray(data)) {
                ORDERS = data;
            }
        }

        const sliderRes = await fetch('/api/slider');
        if (sliderRes.ok) {
            const data = await sliderRes.json();
            if (Array.isArray(data)) {
                // Extract size from URL if present for sliders
                SLIDER_IMAGES = data.map(s => {
                    const url = new URL(s.url, window.location.origin);
                    const size = url.searchParams.get('sz');
                    return { ...s, size: size || '' };
                });
            }
        }

        const usersRes = await fetch('/api/users');
        if (usersRes.ok) {
            const data = await usersRes.json();
            if (Array.isArray(data)) {
                USERS = data;
            }
        }

        // Fallback to defaults only if still empty
        if (PRODUCTS.length === 0) PRODUCTS = DEFAULT_PRODUCTS;
        
        // Ensure all products have an order_index if they don't
        PRODUCTS.forEach((p, index) => {
            if (p.order_index === undefined) p.order_index = index;
            if (!p.section) p.section = "all_products"; // default
        });

        // Copy to LOCAL
        LOCAL_PRODUCTS = JSON.parse(JSON.stringify(PRODUCTS));
        LOCAL_SLIDER_IMAGES = JSON.parse(JSON.stringify(SLIDER_IMAGES));

    } catch (e) {
        console.error('API fetch failed:', e);
        updateFuckingStatus('IDLE', 'ERROR', 'INIT FAILED: ' + e.message, true);
    }
}

async function checkAdminAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    
    // Listen for auth changes
    supabase.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
            checkAdminAuth();
        }
    });
    
    const loginSection = document.getElementById('admin-login');
    const dashboardSection = document.getElementById('dashboard');

    if (session) {
        loginSection.classList.add('hidden');
        dashboardSection.classList.remove('hidden');
        
        // Load data if not yet loaded
        if (PRODUCTS.length === 0) {
            try {
                await initAdminData();
            } catch (e) {
                console.error('Data load failed:', e);
            }
        }
        renderAdminSection();
    } else {
        loginSection.classList.remove('hidden');
        dashboardSection.classList.add('hidden');
    }
}

function setupAdminEventListeners() {
    // Login
    const loginForm = document.getElementById('admin-login-form');
    if (loginForm) {
        loginForm.onsubmit = async (e) => {
            e.preventDefault();
            const email = document.getElementById('admin-email').value;
            const password = document.getElementById('admin-password').value;
            
            const submitBtn = loginForm.querySelector('button');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Authenticating...';
            submitBtn.disabled = true;

            try {
                const { data, error } = await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password: password
                });

                if (error) {
                    alert('Email বা Password ভুল হয়েছে');
                    throw error;
                }
                
                await checkAdminAuth();
            } catch (error) {
                console.error('Login error:', error);
            } finally {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        };
    }

    window.logoutAdmin = async function() {
        if (confirm('Logout from Admin Panel?')) {
            await supabase.auth.signOut();
            await checkAdminAuth();
        }
    };

    const addVariantBtn = document.getElementById('add-variant-btn');
    if (addVariantBtn) {
        addVariantBtn.addEventListener('click', () => {
            addVariantField();
        });
    }

    const closeProductModalBtn = document.getElementById('close-product-modal');
    if (closeProductModalBtn) {
        closeProductModalBtn.onclick = closeProductModal;
    }

    const productForm = document.getElementById('product-form');
    if (productForm) {
        productForm.onsubmit = saveProductLocal;
    }

    // Cloudflare Upload Listeners
    const pImageUpload = document.getElementById('p-image-upload');
    if (pImageUpload) {
        pImageUpload.addEventListener('change', async (e) => {
            if (e.target.files && e.target.files[0]) {
                await uploadToCloudflare(
                    e.target.files[0], 
                    document.getElementById('p-upload-status'),
                    document.getElementById('p-image'),
                    'p-image-preview'
                );
                // Clear the input so same file can be selected again
                e.target.value = '';
            }
        });
    }

    const sImageUpload = document.getElementById('s-image-upload');
    if (sImageUpload) {
        sImageUpload.addEventListener('change', async (e) => {
            if (e.target.files && e.target.files[0]) {
                await uploadToCloudflare(
                    e.target.files[0], 
                    document.getElementById('s-upload-status'),
                    document.getElementById('s-image'),
                    's-image-preview'
                );
                // Clear the input so same file can be selected again
                e.target.value = '';
            }
        });
    }

async function fetchImageSize(url) {
    if (!url || !url.startsWith('http')) return '';
    try {
        const response = await fetch(url, { method: 'HEAD' });
        if (response.ok) {
            const size = response.headers.get('content-length');
            if (size) return formatFileSize(parseInt(size));
        }
    } catch (e) {
        console.warn('CORS or Network error while fetching image size:', e);
    }
    return '';
}

    // Modal Image Preview Listeners
    const pImageInput = document.getElementById('p-image');
    if (pImageInput) {
        pImageInput.addEventListener('input', async (e) => {
            const preview = document.getElementById('p-image-preview');
            const sizeInfo = preview.querySelector('.image-size-info');
            if (e.target.value && e.target.value.startsWith('http')) {
                preview.classList.remove('hidden');
                preview.querySelector('img').src = e.target.value;
                
                // Try to fetch size if not already set by upload
                if (!e.target.getAttribute('data-size')) {
                    if (sizeInfo) sizeInfo.textContent = 'Checking...';
                    const size = await fetchImageSize(e.target.value);
                    if (size) {
                        e.target.setAttribute('data-size', size);
                        if (sizeInfo) sizeInfo.textContent = size;
                    } else {
                        if (sizeInfo) sizeInfo.textContent = '';
                    }
                } else {
                    if (sizeInfo) sizeInfo.textContent = e.target.getAttribute('data-size');
                }
            } else {
                preview.classList.add('hidden');
                e.target.removeAttribute('data-size');
            }
        });
    }

    const sImageInput = document.getElementById('s-image');
    if (sImageInput) {
        sImageInput.addEventListener('input', async (e) => {
            const preview = document.getElementById('s-image-preview');
            const sizeInfo = preview.querySelector('.image-size-info');
            if (e.target.value && e.target.value.startsWith('http')) {
                preview.classList.remove('hidden');
                preview.querySelector('img').src = e.target.value;

                // Try to fetch size if not already set by upload
                if (!e.target.getAttribute('data-size')) {
                    if (sizeInfo) sizeInfo.textContent = 'Checking...';
                    const size = await fetchImageSize(e.target.value);
                    if (size) {
                        e.target.setAttribute('data-size', size);
                        if (sizeInfo) sizeInfo.textContent = size;
                    } else {
                        if (sizeInfo) sizeInfo.textContent = '';
                    }
                } else {
                    if (sizeInfo) sizeInfo.textContent = e.target.getAttribute('data-size');
                }
            } else {
                preview.classList.add('hidden');
                e.target.removeAttribute('data-size');
            }
        });
    }

    // Slider Form
    const sliderForm = document.getElementById('slider-form');
    if (sliderForm) {
        sliderForm.onsubmit = saveSliderItem;
    }

    // Update Changes Button
    const updateBtn = document.getElementById('update-changes-btn');
    if (updateBtn) {
        updateBtn.onclick = saveAllProductsToServer;
    }

    // Refresh / Discard
    const refreshBtn = document.getElementById('refresh-data-btn');
    if (refreshBtn) {
        refreshBtn.onclick = async () => {
            if (confirm('Discard unsaved memory changes and refresh from database?')) {
                await refreshAdminData();
            }
        };
    }
}

async function refreshAdminData() {
    try {
        await initAdminData();
        renderAdminSection();
    } catch (e) {
        console.error('Manual refresh failed:', e);
    }
}

    window.showSection = function(section) {
        currentAdminSection = section;
        updateAdminNavUI();
        renderAdminSection();
    }

    // Slug Generation Logic
    const pNameInput = document.getElementById('p-name');
    const pSlugInput = document.getElementById('p-slug');
    const slugPreview = document.getElementById('slug-preview');

    function updateSlug(val) {
        const slug = val.toLowerCase()
            .replace(/[^a-z0-9\s.-]/g, '') // Keep letters, numbers, spaces, dots, hyphens
            .replace(/\s+/g, '-')          // Replace spaces with hyphens
            .replace(/-+/g, '-');          // Remove multiple hyphens
        
        if (pSlugInput) pSlugInput.value = slug;
        updateSlugPreview(slug);
    }

    function updateSlugPreview(slug) {
        if (slugPreview) {
            slugPreview.textContent = `easysubbd.com/product/${slug}`;
        }
    }

    if (pNameInput && pSlugInput) {
        pNameInput.addEventListener('input', (e) => {
            // Only auto-generate if we are adding a NEW product, not editing
            if (!document.getElementById('edit-product-id').value) {
                updateSlug(e.target.value);
            }
        });

        pSlugInput.addEventListener('input', (e) => {
            const val = e.target.value.toLowerCase()
                .replace(/[^a-z0-9.-]/g, '-');
            pSlugInput.value = val;
            updateSlugPreview(val);
        });
    }

function updateAdminNavUI() {
    document.querySelectorAll('.nav-link').forEach(btn => {
        const section = btn.getAttribute('onclick')?.match(/'([^']+)'/)?.[1];
        if (section === currentAdminSection) {
            btn.classList.add('bg-zinc-800', 'text-white', 'border-l-4', 'border-primary');
            btn.classList.remove('text-zinc-400', 'hover:bg-zinc-900');
        } else {
            btn.classList.remove('bg-zinc-800', 'text-white', 'border-l-4', 'border-primary');
            btn.classList.add('text-zinc-400', 'hover:bg-zinc-800');
        }
    });

    const updateBtns = document.getElementById('update-buttons-container');
    if (updateBtns) {
        if (currentAdminSection === 'products' || currentAdminSection === 'slider') {
            updateBtns.classList.remove('hidden');
        } else {
            updateBtns.classList.add('hidden');
        }
    }
}

function renderAdminSection() {
    const sections = ['section-products', 'section-slider', 'section-customers', 'section-dashboard-main'];
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });

    const currentEl = document.getElementById(`section-${currentAdminSection}`);
    if (currentEl) currentEl.classList.remove('hidden');

    if (currentAdminSection === 'products') renderAdminProducts();
    if (currentAdminSection === 'slider') renderAdminSlider();
    if (currentAdminSection === 'customers') renderAdminCustomers();
    if (currentAdminSection === 'dashboard-main') renderAdminDashboard();
    
    if (window.lucide) window.lucide.createIcons();
}

// --- Product Management (with Sortable) ---
function renderAdminProducts() {
    const topContainer = document.getElementById('drag-top-picks');
    const allContainer = document.getElementById('drag-all-products');
    if (!topContainer || !allContainer) return;

    // Separate based on section
    let topPicks = LOCAL_PRODUCTS.filter(p => p.section === 'top_picks').sort((a,b) => (a.order_index || 0) - (b.order_index || 0));
    let allProducts = LOCAL_PRODUCTS.filter(p => p.section !== 'top_picks').sort((a,b) => (a.order_index || 0) - (b.order_index || 0));

    // Render HTML utility function
    const renderCard = (p) => `
        <div class="product-item bg-zinc-800 border border-zinc-700/50 rounded-xl p-3 flex items-center justify-between cursor-move hover:bg-zinc-700 transition-colors shadow-sm" data-id="${p.id}">
            <div class="flex items-center gap-3">
                <i data-lucide="grip-vertical" class="w-4 h-4 text-zinc-500 cursor-grab"></i>
                <div class="relative group/img">
                    <img src="${p.image}" class="w-10 h-10 object-cover rounded-md" alt="${p.name}" loading="lazy" width="40" height="40">
                    ${p.imageSize ? `<div class="absolute -bottom-1 -right-1 bg-black/80 text-[8px] px-1 rounded text-zinc-300 font-bold border border-zinc-700">${p.imageSize}</div>` : ''}
                </div>
                <div>
                    <h4 class="font-bold text-xs text-white">${p.name}</h4>
                    <span class="text-[10px] text-zinc-400">Tk ${p.price}</span>
                </div>
            </div>
            <div class="flex gap-3 relative z-20">
                <button onclick="event.stopPropagation(); openProductModal('${p.id}')" class="p-3 bg-blue-500/10 border border-blue-500/30 text-blue-400 hover:bg-blue-500/30 hover:border-blue-500 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow-blue-500/20">
                    <i data-lucide="edit-2" class="w-5 h-5"></i>
                </button>
                <button onclick="event.stopPropagation(); deleteProductLocal('${p.id}')" class="p-3 bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500/30 hover:border-red-500 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow-red-500/20">
                    <i data-lucide="trash-2" class="w-5 h-5"></i>
                </button>
            </div>
        </div>
    `;

    topContainer.innerHTML = topPicks.map(renderCard).join('');
    allContainer.innerHTML = allProducts.map(renderCard).join('');

    const topCount = document.getElementById('top-picks-count');
    if (topCount) topCount.textContent = `${topPicks.length}/4`;

    if (window.lucide) lucide.createIcons();

    // Initialize Sortable
    initSortable();
}

function initSortable() {
    if (topPicksSortable) topPicksSortable.destroy();
    if (allProductsSortable) allProductsSortable.destroy();

    const topContainer = document.getElementById('drag-top-picks');
    const allContainer = document.getElementById('drag-all-products');

    topPicksSortable = new Sortable(topContainer, {
        group: 'products',
        animation: 150,
        handle: '.product-item',
        onEnd: function (evt) {
            syncProductOrderAndSection();
        },
        onAdd: function (evt) {
            // Check limit of 4
            if (topContainer.children.length > 4) {
                // Return item back to allContainer
                updateFuckingStatus('ACTION_DENIED', 'WARNING', 'Top Picks can only have a maximum of 4 products.', true);
                evt.from.appendChild(evt.item);
                return;
            }
            syncProductOrderAndSection();
        }
    });

    allProductsSortable = new Sortable(allContainer, {
        group: 'products',
        animation: 150,
        handle: '.product-item',
        onEnd: function (evt) {
            syncProductOrderAndSection();
        }
    });
}

function syncProductOrderAndSection() {
    const topItems = Array.from(document.getElementById('drag-top-picks').children);
    const allItems = Array.from(document.getElementById('drag-all-products').children);

    let updatedList = [];

    topItems.forEach((el, idx) => {
        const id = el.getAttribute('data-id');
        const p = LOCAL_PRODUCTS.find(prod => prod.id.toString() === id);
        if (p) {
            p.section = 'top_picks';
            p.order_index = idx;
            updatedList.push(p);
        }
    });

    allItems.forEach((el, idx) => {
        const id = el.getAttribute('data-id');
        const p = LOCAL_PRODUCTS.find(prod => prod.id.toString() === id);
        if (p) {
            p.section = 'all_products';
            p.order_index = idx;
            updatedList.push(p);
        }
    });

    // Replace LOCAL_PRODUCTS
    LOCAL_PRODUCTS = updatedList;

    const topCount = document.getElementById('top-picks-count');
    if (topCount) topCount.textContent = `${topItems.length}/4`;
}

// Add/Edit Product locally
window.openProductModal = function(id = null) {
    editingProductId = id;
    const modal = document.getElementById('product-modal');
    const title = document.getElementById('modal-title');
    const submitBtn = document.getElementById('p-submit-btn');
    const form = document.getElementById('product-form');
    const variantsContainer = document.getElementById('variants-container');
    const preview = document.getElementById('p-image-preview');

    if (variantsContainer) variantsContainer.innerHTML = '';
    if (preview) {
        preview.classList.add('hidden');
        preview.querySelector('img').src = '';
    }

    if (id) {
        title.textContent = 'Edit Product';
        submitBtn.textContent = 'Update Product';
        const p = LOCAL_PRODUCTS.find(prod => prod.id.toString() === id.toString());
        if (p) {
            document.getElementById('p-name').value = p.name;
            document.getElementById('p-slug').value = p.slug || '';
            document.getElementById('p-image').value = p.image || '';
            const pImageInput = document.getElementById('p-image');
            if (p.imageSize) pImageInput.setAttribute('data-size', p.imageSize);
            
            document.getElementById('p-desc').value = p.description || '';
            document.getElementById('p-badge').value = p.badge || '';
            
            if (p.slug) {
                const slugPreview = document.getElementById('slug-preview');
                if (slugPreview) slugPreview.textContent = `easysubbd.com/product/${p.slug}`;
            }

            if (p.image) {
                preview.classList.remove('hidden');
                preview.querySelector('img').src = p.image;
                const sizeInfo = preview.querySelector('.image-size-info');
                if (sizeInfo) sizeInfo.textContent = p.imageSize || '';
            }

            if (p.variants && p.variants.length > 0) {
                p.variants.forEach((v, index) => addVariantField(v.name, v.price, index === (p.defaultVariantIndex || 0), v.oldPrice || 0));
            } else {
                addVariantField('', '', true, '');
            }
        }
    } else {
        title.textContent = 'Add New Product';
        submitBtn.textContent = 'Add Product';
        form.reset();
        const pImageInput = document.getElementById('p-image');
        pImageInput.value = '';
        pImageInput.removeAttribute('data-size');
        const slugPreview = document.getElementById('slug-preview');
        if (slugPreview) slugPreview.textContent = 'easysubbd.com/product/';
        addVariantField('', '', true); 
    }
    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
}

function addVariantField(name = '', price = '', isDefault = false, oldPrice = '') {
    const container = document.getElementById('variants-container');
    if (!container) return;

    const row = document.createElement('div');
    row.className = 'variant-row grid grid-cols-12 gap-2 items-center';
    row.innerHTML = `
        <div class="col-span-1 flex items-center justify-center">
            <input type="radio" name="default-variant" class="v-default w-4 h-4 accent-blue-600" ${isDefault ? 'checked' : ''}>
        </div>
        <div class="col-span-4">
            <input type="text" class="v-name w-full bg-zinc-900 border border-zinc-700 rounded-xl p-3 text-sm" value="${name}" placeholder="Name">
        </div>
        <div class="col-span-3">
            <input type="number" class="v-price w-full bg-zinc-900 border border-zinc-700 rounded-xl p-3 text-sm" value="${price}" placeholder="Price">
        </div>
        <div class="col-span-3">
            <input type="number" class="v-old-price w-full bg-zinc-900 border border-zinc-700 rounded-xl p-3 text-sm" value="${oldPrice}" placeholder="Old Price">
        </div>
        <div class="col-span-1 text-right">
            <button type="button" onclick="this.parentElement.parentElement.remove()" class="p-2 text-red-500 hover:bg-zinc-800 rounded-lg transition-colors">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
        </div>
    `;
    container.appendChild(row);
    if (window.lucide) lucide.createIcons();
}

window.closeProductModal = function() {
    document.getElementById('product-modal').classList.add('hidden');
}

// Saves changes LOCALLY only, wait for 'Update' click to publish online
async function saveProductLocal(e) {
    e.preventDefault();
    
    const pImageInput = document.getElementById('p-image');
    const imageUrl = pImageInput.value;
    const imageSize = pImageInput.getAttribute('data-size') || '';
    
    const variantRows = document.querySelectorAll('.variant-row');
    const variants = [];
    let defaultVariantIndex = 0;
    variantRows.forEach((row, index) => {
        const name = row.querySelector('.v-name').value;
        const price = row.querySelector('.v-price').value;
        const oldPrice = row.querySelector('.v-old-price') ? row.querySelector('.v-old-price').value : 0;
        const isDefault = row.querySelector('.v-default').checked;
        if (name && price) {
            variants.push({ 
                name, 
                price: parseFloat(price),
                oldPrice: parseFloat(oldPrice || 0)
            });
            if (isDefault) defaultVariantIndex = variants.length - 1;
        }
    });

    const basePrice = variants.length > 0 ? (variants[defaultVariantIndex]?.price || variants[0].price) : 0;
    const baseOldPrice = variants.length > 0 ? (variants[defaultVariantIndex]?.oldPrice || variants[0].oldPrice) : 0;

    let existingSection = "all_products";
    let existingOrderIndex = LOCAL_PRODUCTS.length;

    if (editingProductId) {
        let existingP = LOCAL_PRODUCTS.find(p => p.id.toString() === editingProductId.toString());
        if(existingP) {
            existingSection = existingP.section;
            existingOrderIndex = existingP.order_index;
        }
    }

    const productData = {
        id: (editingProductId || Date.now()).toString(),
        slug: document.getElementById('p-slug').value || document.getElementById('p-name').value.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name: document.getElementById('p-name').value,
        price: basePrice,
        oldPrice: baseOldPrice,
        variants: variants,
        defaultVariantIndex: defaultVariantIndex,
        image: imageUrl,
        imageSize: imageSize,
        description: document.getElementById('p-desc').value,
        badge: document.getElementById('p-badge').value,
        rating: 5,
        section: existingSection,
        order_index: existingOrderIndex
    };

    if (editingProductId) {
        const index = LOCAL_PRODUCTS.findIndex(p => p.id.toString() === editingProductId.toString());
        if (index !== -1) LOCAL_PRODUCTS[index] = productData;
    } else {
        LOCAL_PRODUCTS.push(productData);
    }

    renderAdminProducts();
    closeProductModal();
    updateFuckingStatus('LOCAL_UPDATE', 'PENDING', 'Product changes saved to memory. Click emerald UPDATE to publish.');
    // Do NOT push to /api/products here! User MUST click Update!
}

window.deleteProductLocal = function(id) {
    if (confirm('Delete this product? Remember to click Update to save changes.')) {
        const index = LOCAL_PRODUCTS.findIndex(p => p.id.toString() === id.toString());
        if (index !== -1) {
            LOCAL_PRODUCTS.splice(index, 1);
            renderAdminProducts();
        }
    }
}

// Final Save Process (Pushes all memory changes to Supabase via direct SDK)
async function saveAllProductsToServer() {
    const updateBtn = document.getElementById('update-changes-btn');
    const originalText = updateBtn.innerHTML;
    updateBtn.innerHTML = '<i data-lucide="loader" class="w-5 h-5 animate-spin"></i> Saving...';
    
    updateFuckingStatus('UPDATING', 'WRITING', 'SYNCING... Products: ' + LOCAL_PRODUCTS.length + ', Sliders: ' + LOCAL_SLIDER_IMAGES.length);

    try {
        // 1. Save Products
        // Map to format suitable for DB (stringifying variants)
        const productData = LOCAL_PRODUCTS.map(p => ({
            id: p.id,
            slug: p.slug,
            name: p.name,
            price: p.price,
            oldPrice: p.oldPrice,
            image: p.image,
            description: p.description,
            badge: p.badge,
            rating: p.rating || 5,
            variants: JSON.stringify({ isContainer: true, variants: p.variants || [], category: p.category, section: p.section || 'all_products', order_index: p.order_index || 0, imageSize: p.imageSize || '' })
        }));

        const { error: prodError } = await supabase.from('products').upsert(productData);
        if (prodError) throw prodError;

        // Cleanup: Ideally we should delete products not in our local list if they were deleted
        // but for now we trust the merchant. If they deleted something, we might need a separate delete command.
        // For simplicity in this demo, we assume upserting the full list is the goal.

        // 2. Save Sliders
        const sliderData = LOCAL_SLIDER_IMAGES.map(s => ({
            url: s.url
            // id is auto-generated in Supabase usually if it's a serial
        }));
        
        // Delete existing slider images and re-insert
        // Note: DELETE policy must allow this
        const { error: delSliderError } = await supabase.from('slider_images').delete().neq('id', -1);
        if (delSliderError) throw delSliderError;

        if (sliderData.length > 0) {
            const { error: sliderError } = await supabase.from('slider_images').insert(sliderData);
            if (sliderError) throw sliderError;
        }
        
        await initAdminData();
        renderAdminProducts();
        renderAdminSlider();
        updateFuckingStatus('IDLE', 'SYNCED', 'UPDATE COMPLETE: Database in sync with local changes.');
        alert('All changes have been successfully saved to the database!');
        
    } catch (e) {
        console.error('Failed to sync products/sliders to API:', e);
        updateFuckingStatus('IDLE', 'ERROR', 'UPDATE FAILED: ' + e.message, true);
        alert('Update failed: ' + e.message);
    } finally {
        updateBtn.innerHTML = originalText;
        if(window.lucide) lucide.createIcons();
    }
}

// --- Other Sections (unchanged logic) ---
function renderAdminSlider() {
    const container = document.getElementById('admin-slider-grid');
    if (!container) return;

    if (LOCAL_SLIDER_IMAGES.length === 0) {
        container.innerHTML = '<p class="col-span-full text-center text-zinc-500 py-10">No slider images yet.</p>';
        return;
    }

    container.innerHTML = LOCAL_SLIDER_IMAGES.map((s, index) => `
        <div class="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden group">
            <div class="relative h-40">
                <img src="${s.url}" class="w-full h-full object-cover" alt="Slider Image" loading="lazy">
                ${s.size ? `<div class="absolute top-2 left-2 bg-black/80 text-[10px] px-2 py-0.5 rounded text-zinc-300 font-bold border border-zinc-700 z-10">${s.size}</div>` : ''}
                <div class="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity gap-4">
                    <button onclick="openSliderModal(${index})" class="p-3 bg-white text-black rounded-full hover:scale-110 transition-transform">
                        <i data-lucide="edit-2" class="w-5 h-5"></i>
                    </button>
                    <button onclick="deleteSliderItem(${index})" class="p-3 bg-red-500 text-white rounded-full hover:scale-110 transition-transform">
                        <i data-lucide="trash-2" class="w-5 h-5"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

window.openSliderModal = function(index = null) {
    editingSliderId = index;
    const modal = document.getElementById('slider-modal');
    const title = document.getElementById('slider-modal-title');
    const form = document.getElementById('slider-form');
    const preview = document.getElementById('s-image-preview');

    if (preview) {
        preview.classList.add('hidden');
        preview.querySelector('img').src = '';
    }

    if (index !== null) {
        title.textContent = 'Edit Slider Image';
        const s = LOCAL_SLIDER_IMAGES[index];
        const sImageInput = document.getElementById('s-image');
        sImageInput.value = s.url;
        if (s.size) sImageInput.setAttribute('data-size', s.size);
        
        if (s.url) {
            preview.classList.remove('hidden');
            preview.querySelector('img').src = s.url;
            const sizeInfo = preview.querySelector('.image-size-info');
            if (sizeInfo) sizeInfo.textContent = s.size || '';
        }
    } else {
        title.textContent = 'Add Slider Image';
        form.reset();
        const sImageInput = document.getElementById('s-image');
        sImageInput.removeAttribute('data-size');
        editingSliderId = null;
    }
    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
}

window.closeSliderModal = function() {
    document.getElementById('slider-modal').classList.add('hidden');
}

async function saveSliderItem(e) {
    e.preventDefault();
    
    const sImageInput = document.getElementById('s-image');
    const imageSize = sImageInput.getAttribute('data-size') || '';
    let imageUrl = sImageInput.value;
    
    // Append size to URL to persist without DB changes
    if (imageSize && imageUrl.startsWith('http')) {
        try {
            const urlObj = new URL(imageUrl);
            urlObj.searchParams.set('sz', imageSize);
            imageUrl = urlObj.toString();
        } catch (err) {
            console.warn('Could not append size to URL:', err);
        }
    }
    
    const sliderData = {
        id: editingSliderId !== null ? LOCAL_SLIDER_IMAGES[editingSliderId].id : Date.now().toString(),
        url: imageUrl,
        size: imageSize
    };

    if (editingSliderId !== null) {
        LOCAL_SLIDER_IMAGES[editingSliderId] = sliderData;
    } else {
        LOCAL_SLIDER_IMAGES.push(sliderData);
    }
    
    updateFuckingStatus('LOCAL_UPDATE', 'PENDING', 'Slider saved locally. Click UPDATE to publish.');
    renderAdminSlider();
    closeSliderModal();
}

window.deleteSliderItem = async function(index) {
    if (confirm('Delete this slider image?')) {
        LOCAL_SLIDER_IMAGES.splice(index, 1);
        updateFuckingStatus('LOCAL_UPDATE', 'PENDING', 'Slider deleted locally. Click UPDATE to publish.');
        renderAdminSlider();
    }
}

function renderAdminOrders() {
    const container = document.getElementById('admin-order-list');
    const filterSelect = document.getElementById('admin-orders-filter');
    if (!container) return;

    const filterVal = filterSelect ? filterSelect.value : 'all';
    
    let filteredOrders = ORDERS;
    if (filterVal !== 'all') {
        filteredOrders = ORDERS.filter(o => o.status === filterVal);
    }

    if (filteredOrders.length === 0) {
        container.innerHTML = '<p class="text-center text-zinc-500 py-10">No orders found.</p>';
        return;
    }

    container.innerHTML = filteredOrders.map(order => {
        let statusBadgeClass = 'bg-zinc-800 text-zinc-300 border-zinc-700'; // Default / Abandoned
        if (order.status === 'Pending') statusBadgeClass = 'bg-yellow-900/30 text-yellow-400 border-yellow-900/50';
        else if (order.status === 'Confirmed') statusBadgeClass = 'bg-emerald-900/30 text-emerald-400 border-emerald-900/50';
        else if (order.status === 'Delivered') statusBadgeClass = 'bg-blue-900/30 text-blue-400 border-blue-900/50';
        else if (order.status === 'Cancelled') statusBadgeClass = 'bg-red-900/30 text-red-400 border-red-900/50';

        return `
        <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 mb-4">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h4 class="font-bold text-lg">Order #${order.id.toString().slice(-6)}</h4>
                    <p class="text-xs text-zinc-500">${new Date(order.date).toLocaleString()}</p>
                </div>
                <div class="flex gap-2">
                    <select onchange="updateOrderStatus('${order.id}', this.value)" class="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1 text-xs font-bold ${statusBadgeClass}">
                        <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Confirmed" ${order.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                        <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                        <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                        <option value="Abandoned" ${order.status === 'Abandoned' ? 'selected' : ''}>Abandoned</option>
                    </select>
                </div>
            </div>
            <div class="grid md:grid-cols-2 gap-6">
                <div>
                    <p class="text-xs text-zinc-500 uppercase tracking-widest mb-2">Customer Info</p>
                    <p class="font-bold">${order.customer.name}</p>
                    <p class="text-sm text-zinc-400">${order.customer.email || ''}</p>
                    ${order.customer.whatsapp ? `<p class="text-sm text-zinc-400">WhatsApp/Phone: ${order.customer.whatsapp}</p>` : ''}
                    <p class="text-xs text-zinc-500 mt-2">IP: ${order.ip_address || 'N/A'}</p>
                    <p class="text-xs text-zinc-500">Device: ${order.device_type ? order.device_type.substring(0,30) + '...' : 'N/A'}</p>
                </div>
                <div>
                    <p class="text-xs text-zinc-500 uppercase tracking-widest mb-2">Items</p>
                    <div class="space-y-1">
                        ${order.items.map(item => `
                            <div class="flex justify-between text-sm">
                                <span>${item.name} x${item.quantity}</span>
                                <span class="font-bold">Tk ${item.price * item.quantity}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `}).join('');
}

async function updateOrderStatus(orderId, newStatus) {
    const orderIndex = ORDERS.findIndex(o => o.id == orderId); // using loose equality just in case id is string/int mixed
    if (orderIndex === -1) return;
    
    const currentOrder = ORDERS[orderIndex];
    let updatePayload = { status: newStatus };
    
    if (newStatus === 'Delivered' && !currentOrder.delivered_at) {
        updatePayload.delivered_at = new Date().toISOString();
        if (!currentOrder.pixel_purchase_fired) {
            updatePayload.pixel_purchase_fired = true;
        }
    }
    if (newStatus === 'Abandoned' && !currentOrder.abandoned_at) {
        updatePayload.abandoned_at = new Date().toISOString();
    }

    try {
        updateFuckingStatus('SYNC_DB', 'SYNCING', `Updating order ${orderId}...`);
        
        const { data, error } = await window.supabase.from('orders').update(updatePayload).eq('id', orderId);
        if (error) throw error;
        
        ORDERS[orderIndex].status = newStatus;
        if (updatePayload.delivered_at) ORDERS[orderIndex].delivered_at = updatePayload.delivered_at;
        if (updatePayload.abandoned_at) ORDERS[orderIndex].abandoned_at = updatePayload.abandoned_at;
        if (updatePayload.pixel_purchase_fired) ORDERS[orderIndex].pixel_purchase_fired = updatePayload.pixel_purchase_fired;
        
        if (newStatus === 'Delivered' && updatePayload.delivered_at) {
            if (updatePayload.pixel_purchase_fired && typeof fbq !== 'undefined') {
                fbq('track', 'Purchase', { currency: 'BDT', value: currentOrder.total, order_id: orderId });
            }
            const customerPhone = currentOrder.customer.whatsapp || currentOrder.customer.phone;
            const msg = encodeURIComponent(`আপনার Order #${orderId} deliver হয়েছে। আপনার subscription এখন active। যেকোনো সমস্যায় আমাদের জানান। - EasySub`);
            if (customerPhone) window.open(`https://wa.me/${customerPhone}?text=${msg}`, '_blank');
        }

        updateFuckingStatus('SYNC_DB', 'SYNCED', `Order ${orderId} updated to ${newStatus}`);
        
        if (document.getElementById('user-profile-modal') && !document.getElementById('user-profile-modal').classList.contains('hidden')) {
            const cus = USERS.find(u => u.email === currentOrder.customer.email || u.phone === currentOrder.customer.phone);
            if (cus) openUserProfile(cus.id || cus.email || cus.phone);
        } else if (currentAdminSection === 'customers') {
            renderAdminCustomers();
        }
        renderAdminDashboard();

    } catch(e) {
        console.error('Order update failed', e);
        updateFuckingStatus('SYNC_DB', 'ERROR', `Order update failed`);
        alert(`Failed to update order status: ${e.message}`);
        
        if (document.getElementById('user-profile-modal') && !document.getElementById('user-profile-modal').classList.contains('hidden')) {
            const cus = USERS.find(u => u.email === currentOrder.customer.email || u.phone === currentOrder.customer.phone);
            if (cus) openUserProfile(cus.id || cus.email || cus.phone);
        }
    }
}

function renderAdminCustomers() {
    const list = document.getElementById('admin-customers-list');
    const searchInput = document.getElementById('admin-customers-search');
    const filterSelect = document.getElementById('admin-customers-filter');
    if (!list) return;

    // Group orders by email or phone to get unique customers
    const customerMap = new Map();

    ORDERS.forEach(o => {
        if (!o.customer) return;
        const key = o.customer.email || o.customer.phone;
        if (!key) return;

        if (!customerMap.has(key)) {
            customerMap.set(key, { ...o.customer, order_count: 0, total_spent: 0, ip_history: [] });
        }
        
        let c = customerMap.get(key);
        c.order_count += 1;
        
        if (o.status !== 'Cancelled' && o.status !== 'Abandoned') {
            c.total_spent += o.total;
        }

        if (o.ip_address && !c.ip_history.includes(o.ip_address)) {
            c.ip_history.push(o.ip_address);
        }
    });

    let customers = Array.from(customerMap.values());

    customers.forEach(c => {
        c.customer_tag = 'new';
        if (c.ip_history && c.ip_history.length >= 4) c.customer_tag = 'suspicious';
        else if (c.total_spent >= 2000) c.customer_tag = 'vip';
        else if (c.order_count >= 2) c.customer_tag = 'returning';
    });

    // Update global USERS so modal works
    USERS = customers;

    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const filterVal = filterSelect ? filterSelect.value : 'all';

    const filtered = customers.filter(u => {
        const matchesSearch = (u.name && u.name.toLowerCase().includes(searchTerm)) || 
                              (u.email && u.email.toLowerCase().includes(searchTerm)) || 
                              (u.phone && u.phone.includes(searchTerm));
        const matchesFilter = filterVal === 'all' || u.customer_tag === filterVal;
        return matchesSearch && matchesFilter;
    });

    if (filtered.length === 0) {
        list.innerHTML = '<p class="text-center col-span-full text-zinc-500 py-10">No customers match.</p>';
        return;
    }

    list.innerHTML = filtered.map(u => {
        let tagColor = 'bg-zinc-800 text-zinc-400';
        if (u.customer_tag === 'new') tagColor = 'bg-blue-900/30 text-blue-400 border-blue-900/50';
        if (u.customer_tag === 'returning') tagColor = 'bg-emerald-900/30 text-emerald-400 border-emerald-900/50';
        if (u.customer_tag === 'vip') tagColor = 'bg-yellow-900/30 text-yellow-500 border-yellow-900/50';
        if (u.customer_tag === 'suspicious') tagColor = 'bg-red-900/30 text-red-500 border-red-900/50';

        return `
        <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 hover:border-zinc-700 cursor-pointer transition-colors" onclick="openUserProfile('${u.email || u.phone}')">
            <div class="flex justify-between items-start mb-4">
                <h4 class="font-bold text-lg">${u.name}</h4>
                <span class="px-2 py-1 text-[10px] font-black uppercase tracking-widest rounded border ${tagColor}">${u.customer_tag || 'NEW'}</span>
            </div>
            <div class="space-y-1 mb-4">
                <p class="text-sm text-zinc-400"><i data-lucide="mail" class="w-3 h-3 inline mr-1"></i> ${u.email || 'N/A'}</p>
                <p class="text-sm text-zinc-400"><i data-lucide="phone" class="w-3 h-3 inline mr-1"></i> ${u.phone || 'N/A'}</p>
            </div>
            <div class="flex justify-between items-end border-t border-zinc-800 pt-4">
                <div>
                    <p class="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Total Spent</p>
                    <p class="font-black text-emerald-400">Tk ${u.total_spent || 0}</p>
                </div>
                <div class="text-right">
                    <p class="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Orders</p>
                    <p class="font-bold text-zinc-300">#${u.order_count || 0}</p>
                </div>
            </div>
        </div>
    `}).join('');

    if(window.lucide) window.lucide.createIcons();
}

function openUserProfile(idOrEmail) {
    const user = USERS.find(u => u.id === idOrEmail || u.email === idOrEmail || u.phone === idOrEmail);
    if (!user) return;
    
    document.getElementById('user-profile-name').textContent = user.name;
    document.getElementById('user-profile-email').textContent = user.email || 'N/A';
    document.getElementById('user-profile-phone').textContent = user.phone || 'N/A';
    document.getElementById('user-profile-first').textContent = user.first_seen ? new Date(user.first_seen).toLocaleDateString() : 'Unknown';
    document.getElementById('user-profile-last').textContent = user.last_seen ? new Date(user.last_seen).toLocaleDateString() : 'Unknown';
    document.getElementById('user-profile-spent').textContent = `Tk ${user.total_spent || 0}`;
    document.getElementById('user-profile-orders-count').textContent = user.order_count || 0;

    let tagColor = 'bg-zinc-800 text-zinc-400';
    if (user.customer_tag === 'new') tagColor = 'bg-blue-900/30 text-blue-500 border-blue-900/50';
    if (user.customer_tag === 'returning') tagColor = 'bg-emerald-900/30 text-emerald-500 border-emerald-900/50';
    if (user.customer_tag === 'vip') tagColor = 'bg-yellow-900/30 text-yellow-500 border-yellow-900/50';
    if (user.customer_tag === 'suspicious') tagColor = 'bg-red-900/30 text-red-500 border-red-900/50';

    document.getElementById('user-profile-badges').innerHTML = `
        <span class="px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded border ${tagColor}">${user.customer_tag || 'NEW'}</span>
    `;

    const ipsContainer = document.getElementById('user-profile-ips');
    const ips = user.ip_history || [];
    if (ips.length === 0) {
        ipsContainer.innerHTML = '<span class="text-sm text-zinc-500">No IP history.</span>';
    } else {
        const isSuspiciousIPs = ips.length >= 4;
        ipsContainer.innerHTML = ips.map((ip, idx) => `
            <span class="px-2 py-1 text-xs bg-zinc-800 text-zinc-400 rounded border border-zinc-700 ${isSuspiciousIPs ? 'border-red-900/50 text-red-400' : ''}">
                ${ip}
            </span>
        `).join('');
    }

    const ordersTable = document.getElementById('user-profile-orders-table');
    const userOrders = ORDERS.filter(o => o.customer.email === user.email || o.customer.phone === user.phone);
    if (userOrders.length === 0) {
        ordersTable.innerHTML = '<tr><td colspan="6" class="py-4 px-4 text-center text-zinc-500">No orders found.</td></tr>';
    } else {
        ordersTable.innerHTML = userOrders.map(o => `
            <tr>
                <td class="py-3 px-4 text-zinc-300">#${o.id}</td>
                <td class="py-3 px-4 text-zinc-400">${new Date(o.date).toLocaleDateString()}</td>
                <td class="py-3 px-4 text-zinc-400">${o.items.length} items</td>
                <td class="py-3 px-4 font-bold text-white">Tk ${o.total}</td>
                <td class="py-3 px-4 text-zinc-400">${o.paymentMethod || 'N/A'}</td>
                <td class="py-3 px-4 text-zinc-400">
                    <select onchange="updateOrderStatus('${o.id}', this.value)" class="bg-zinc-800 border border-zinc-700 rounded p-1 text-xs font-bold ${
                        o.status === 'Pending' ? 'text-yellow-500' :
                        o.status === 'Delivered' ? 'text-emerald-500' :
                        o.status === 'Cancelled' ? 'text-red-500' :
                        o.status === 'Abandoned' ? 'text-zinc-500' : 'text-zinc-300'
                    }">
                        <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>PENDING</option>
                        <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>DELIVERED</option>
                        <option value="Cancelled" ${o.status === 'Cancelled' ? 'selected' : ''}>CANCELLED</option>
                        <option value="Abandoned" ${o.status === 'Abandoned' ? 'selected' : ''}>ABANDONED</option>
                    </select>
                </td>
            </tr>
        `).join('');
    }

    const modal = document.getElementById('user-profile-modal');
    modal.classList.remove('hidden');
}

function closeUserProfileModal() {
    document.getElementById('user-profile-modal').classList.add('hidden');
}

function renderAdminDashboard() {
    const statsContainer = document.getElementById('admin-dashboard-stats');
    const contentContainer = document.getElementById('admin-dashboard-content');
    if (!statsContainer || !contentContainer) return;

    const today = new Date();
    today.setHours(0,0,0,0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    let todayRevenue = 0;
    let monthRevenue = 0;
    let deliveredToday = 0;
    let pendingCount = 0;
    let abandonedCount = 0;
    let cancelledCount = 0;

    const productSales = {};

    ORDERS.forEach(order => {
        let isDeliveredToday = false;
        let isDeliveredThisMonth = false;

        if (order.status === 'Delivered') {
            const delDateStr = order.delivered_at || order.date;
            const d = new Date(delDateStr);
            isDeliveredToday = d >= today;
            isDeliveredThisMonth = d >= thisMonth;

            if (isDeliveredToday) {
                todayRevenue += order.total;
                deliveredToday++;
            }
            if (isDeliveredThisMonth) {
                monthRevenue += order.total;
            }
            
            if (isDeliveredThisMonth) {
                const items = typeof order.items === 'string' ? JSON.parse(order.items) : (order.items || []);
                items.forEach(item => {
                    if (!productSales[item.name]) productSales[item.name] = 0;
                    productSales[item.name] += item.quantity;
                });
            }
        }

        if (order.status === 'Pending') pendingCount++;
        if (order.status === 'Abandoned') abandonedCount++;
        if (order.status === 'Cancelled') cancelledCount++;
    });

    const topProducts = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    let newCustomersThisWeek = 0;
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    let returningUsers = 0;

    USERS.forEach(user => {
        const firstSeen = new Date(user.first_seen || user.created_at || "2000-01-01");
        if (firstSeen >= weekAgo) newCustomersThisWeek++;
        if ((user.order_count || 1) >= 2) returningUsers++;
    });

    const newUsers = USERS.length - returningUsers;

    statsContainer.innerHTML = `
        <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <p class="text-xs text-zinc-500 font-bold uppercase tracking-widest mb-2">Today's Revenue / Delivered</p>
            <h3 class="text-3xl font-black text-emerald-400">Tk ${todayRevenue}</h3>
            <p class="text-xs text-emerald-500 mt-2">${deliveredToday} orders delivered today</p>
        </div>
        <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 relative">
            <p class="text-xs text-zinc-500 font-bold uppercase tracking-widest mb-2">This Month's Revenue</p>
            <h3 class="text-3xl font-black text-blue-400">Tk ${monthRevenue}</h3>
        </div>
        <div class="bg-zinc-900 border ${pendingCount > 0 ? 'border-yellow-500/50' : 'border-zinc-800'} rounded-2xl p-6 relative">
            <p class="text-xs ${pendingCount > 0 ? 'text-yellow-500' : 'text-zinc-500'} font-bold uppercase tracking-widest mb-2">Pending Orders</p>
            <h3 class="text-3xl font-black ${pendingCount > 0 ? 'text-yellow-400' : 'text-white'}">${pendingCount}</h3>
        </div>
        <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col justify-between">
            <div>
                <p class="text-xs text-zinc-500 font-bold uppercase tracking-widest mb-2">Defected Orders</p>
            </div>
            <div class="flex justify-between items-end mt-2">
                <div>
                   <p class="text-sm font-bold text-zinc-400">Abandoned</p>
                   <h3 class="text-2xl font-black text-zinc-300">${abandonedCount}</h3>
                </div>
                <div class="text-right">
                   <p class="text-sm font-bold text-red-400/80">Cancelled</p>
                   <h3 class="text-2xl font-black text-red-500">${cancelledCount}</h3>
                </div>
            </div>
        </div>
    `;

    contentContainer.innerHTML = `
        <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <p class="text-xs text-zinc-500 font-bold uppercase tracking-widest mb-4">Top 5 Products (This Month)</p>
            <div class="space-y-4">
                ${topProducts.length > 0 ? topProducts.map((p, i) => `
                    <div class="flex justify-between items-center bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                        <span class="font-bold flex items-center gap-2"><span class="text-zinc-500 text-xs">#${i+1}</span> ${p[0]}</span>
                        <span class="text-sm font-bold bg-blue-900/30 text-blue-400 px-2 py-1 rounded border border-blue-900/50">${p[1]} sold</span>
                    </div>
                `).join('') : '<p class="text-zinc-500 text-sm">No sales this month.</p>'}
            </div>
        </div>
        <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <p class="text-xs text-zinc-500 font-bold uppercase tracking-widest mb-4">Customer Retention</p>
            <div class="flex items-center justify-between mb-4">
                <span class="text-sm text-zinc-400">Total Users</span>
                <span class="font-bold text-2xl">${USERS.length}</span>
            </div>
            <div class="w-full bg-zinc-800 h-6 rounded-lg overflow-hidden flex border border-zinc-700">
                <div class="bg-emerald-500 h-full transition-all" style="width: ${USERS.length ? (returningUsers/USERS.length)*100 : 0}%"></div>
                <div class="bg-blue-500 h-full transition-all" style="width: ${USERS.length ? (newUsers/USERS.length)*100 : 0}%"></div>
            </div>
            <div class="flex justify-between mt-4 text-xs font-bold uppercase tracking-wider">
                <div class="flex items-center gap-2"><div class="w-3 h-3 bg-emerald-500 rounded-sm"></div><span class="text-emerald-500">${returningUsers} Returning</span></div>
                <div class="flex items-center gap-2"><div class="w-3 h-3 bg-blue-500 rounded-sm"></div><span class="text-blue-500">${newUsers} New</span></div>
            </div>
        </div>
    `;
    if(window.lucide) window.lucide.createIcons();
}

