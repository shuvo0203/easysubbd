// Supabase Initialization for Admin
const SUPABASE_URL = 'https://afbheddhzalracgsekli.supabase.co';
// WARNING: Replace this with your public ANON KEY from Supabase Dashboard -> Project Settings -> API
const SUPABASE_ANON_KEY = 'sb_publishable_zbwrFdZFbViG-hPb0_ZOBg_NzUe-hUH'; 

// Initialize the real Supabase SDK client for Admin panel
const sb = window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
// Overwrite the global supabase object from api-mock.js for admin operations
window.supabase = sb;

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

    logger.log('UPLOAD_INIT', `Preparing image upload (${fileSize})...`, 'blue', 'IMAGE_UPLOAD');

    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/upload-image');

        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                statusEl.innerHTML = `<span class="text-blue-400">Uploading... ${percent}% (${fileSize})</span>`;
                // Don't flood the log with every percent?
                // Maybe once every 25%
                if (percent % 25 === 0) {
                    logger.log('UPLOAD_PROGRESS', `Cloudflare: ${percent}% of ${fileSize} uploaded.`, 'blue', 'IMAGE_UPLOAD');
                }
            }
        };

        xhr.onload = () => {
            try {
                const response = JSON.parse(xhr.responseText);
                if (xhr.status >= 200 && xhr.status < 300 && response.success) {
                    const imageUrl = response.result.variants[0];
                    urlInputEl.value = imageUrl;
                    urlInputEl.setAttribute('data-size', fileSize);
                    
                    logger.log('UPLOAD_COMPLETED', 'Image successfully hosted on Supabase Storage.', 'green', 'IMAGE_UPLOAD');
                    logger.log('ACTION_DETAIL', `Filename: ${file.name} | Size: ${fileSize}`, 'blue');
                    
                    // ... preview logic ...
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

// Activity Logger System
class ActivityLogger {
    constructor() {
        this.entries = [];
        this.maxEntries = 50;
        this.errorCount = 0;
        this.isPanelOpen = false;
        
        // Map elements
        this.elements = {
            entries: document.getElementById('activity-log-entries'),
            dot: document.getElementById('status-dot'),
            text: document.getElementById('status-text-prefix'), // Mapping to the left text
            dbBadge: document.getElementById('db-status-badge'),
            dbDot: document.getElementById('db-status-dot'),
            dbText: document.getElementById('db-status-text'),
            errBadge: document.getElementById('error-count-badge'),
            errText: document.getElementById('error-count-text'),
            panel: document.getElementById('activity-log-panel'),
            chevron: document.getElementById('activity-panel-chevron'),
            trigger: document.getElementById('status-bar-trigger')
        };

        this.init();
    }

    init() {
        if (this.elements.trigger) {
            this.elements.trigger.onclick = () => this.togglePanel();
        }
        this.updateUI();
    }

    togglePanel() {
        this.isPanelOpen = !this.isPanelOpen;
        if (this.elements.panel) {
            this.elements.panel.classList.toggle('open', this.isPanelOpen);
        }
        if (this.elements.chevron) {
            this.elements.chevron.style.transform = this.isPanelOpen ? 'rotate(180deg)' : 'rotate(0deg)';
        }
    }

    log(title, detail = '', type = 'blue', tag = null) {
        // Fix 4: Auto-resolve logic
        // If we are logging a success (green) or info (blue) that resolves a previous tag
        if ((type === 'green' || type === 'success') && tag) {
            const existingError = this.entries.find(e => e.tag === tag && (e.type === 'red' || e.type === 'error'));
            if (existingError) {
                existingError.type = 'green';
                existingError.title = `[RESOLVED] ${existingError.title}`;
                existingError.detail = `${existingError.detail} → Resolved ✓`;
                
                // Decrement error count if it was an error
                this.errorCount = Math.max(0, this.errorCount - 1);
                
                this.updateUI();
                this.scheduleAutoDismiss(existingError);
                return existingError.id;
            }
        }

        const entryId = Date.now() + Math.random();
        const entry = {
            id: entryId,
            tag: tag, // Fix 4: track specific error types
            timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false }),
            title: title.toUpperCase(),
            detail,
            type: type.toLowerCase(), // blue, green, red, yellow
            dismissed: false
        };

        this.entries.unshift(entry);
        if (this.entries.length > this.maxEntries) {
            this.entries.pop();
        }

        if (type === 'red' || type === 'error') {
            this.errorCount++;
        }

        this.updateUI();
        this.scheduleAutoDismiss(entry);
        return entryId;
    }

    scheduleAutoDismiss(entry) {
        let timeout = 0;
        // Fix 3: Updated persistence rules
        if (entry.type === 'green' || entry.type === 'success') timeout = 30000; // 30 sec
        if (entry.type === 'blue' || entry.type === 'info') timeout = 15000; // 15 sec

        // Red and Yellow never auto-dismiss (timeout remains 0)

        if (timeout > 0) {
            if (entry.autoDismissTimeout) clearTimeout(entry.autoDismissTimeout);
            entry.autoDismissTimeout = setTimeout(() => {
                this.dismiss(entry.id, true);
            }, timeout);
        }
    }

    dismiss(id, auto = false) {
        const index = this.entries.findIndex(e => e.id === id);
        if (index === -1) return;

        const entry = this.entries[index];
        if ((entry.type === 'red' || entry.type === 'error') && auto) return;
        
        if (entry.type === 'red' || entry.type === 'error') {
            this.errorCount = Math.max(0, this.errorCount - 1);
        }

        this.entries.splice(index, 1);
        this.updateUI();
    }

    clearNonErrors() {
        this.entries = this.entries.filter(e => e.type === 'red' || e.type === 'error' || e.type === 'yellow' || e.type === 'warning');
        this.updateUI();
    }

    updateUI() {
        if (!this.elements.entries) return;

        // Update Top Bar
        const latest = this.entries[0];
        if (latest) {
            this.elements.text.textContent = latest.title;
            this.elements.text.style.color = '#666666';
            this.elements.dot.className = `w-2.5 h-2.5 rounded-full status-dot-blink transition-all duration-500 ${this.getDotClass(latest.type)}`;
        } else {
            this.elements.text.textContent = 'IDLE';
            this.elements.text.style.color = '#666666';
            this.elements.dot.className = 'w-2.5 h-2.5 rounded-full bg-[#00ff41] shadow-[0_0_8px_#00ff41] status-dot-blink';
        }

        // Update Error Badge
        if (this.errorCount > 0) {
            this.elements.errBadge.classList.remove('hidden');
            this.elements.errBadge.classList.add('flex');
            this.elements.errText.textContent = this.errorCount;
            this.elements.dot.classList.add('dot-pulse-red');
        } else {
            this.elements.errBadge.classList.add('hidden');
            this.elements.errBadge.classList.remove('flex');
            this.elements.dot.classList.remove('dot-pulse-red');
        }

        // Render Entries
        const entryHtml = this.entries.map(e => `
            <div class="log-entry relative border-l-[3px] ${this.getBorderColor(e.type)} px-5 py-2 border-b border-[#111111] animate-slide-in">
                <div class="flex justify-between items-center mb-1">
                    <div class="flex items-center gap-3">
                        <span class="text-[11px] text-[#444444] font-mono">${e.timestamp}</span>
                        <span class="font-bold tracking-tight text-[13px] font-mono ${this.getTitleColor(e.type)}">${e.title}</span>
                    </div>
                    ${(e.type === 'red' || e.type === 'error' || e.type === 'yellow' || e.type === 'warning') ? `
                        <button onclick="logger.dismiss(${e.id})" class="text-[10px] font-bold text-[#444444] hover:text-[#ff3333] transition-colors uppercase tracking-widest cursor-pointer opacity-50 hover:opacity-100">[ DISMISS ]</button>
                    ` : ''}
                </div>
                <div class="text-[#666666] text-[11px] font-mono leading-relaxed pl-1">
                    ${e.detail}
                </div>
            </div>
        `).join('');

        const cursorHtml = `<div class="px-5 py-2 text-[#00ff41] font-mono text-[13px] flex items-center">
            <span class="mr-2">_</span>
            <div class="terminal-cursor"></div>
        </div>`;

        this.elements.entries.innerHTML = entryHtml + cursorHtml;

        if (window.lucide) lucide.createIcons();
    }

    getDotClass(type) {
        switch (type) {
            case 'green': case 'success': return 'bg-[#00ff41] shadow-[0_0_8px_#00ff41]';
            case 'red': case 'error': return 'bg-[#ff3333] shadow-[0_0_8px_#ff3333]';
            case 'yellow': case 'warning': return 'bg-[#ffaa00] shadow-[0_0_8px_#ffaa00]';
            case 'blue': case 'info': return 'bg-[#4444ff] shadow-[0_0_8px_#4444ff]';
            default: return 'bg-[#666666]';
        }
    }

    getBorderColor(type) {
        switch (type) {
            case 'green': case 'success': return 'border-[#00ff41]';
            case 'red': case 'error': return 'border-[#ff3333]';
            case 'yellow': case 'warning': return 'border-[#ffaa00]';
            case 'blue': case 'info': return 'border-[#4444ff]';
            default: return 'border-[#333333]';
        }
    }

    getTitleColor(type) {
        switch (type) {
            case 'green': case 'success': return 'text-[#00ff41]';
            case 'red': case 'error': return 'text-[#ff3333]';
            case 'yellow': case 'warning': return 'text-[#ffaa00]';
            case 'blue': case 'info': return 'text-[#4444ff]';
            default: return 'text-[#666666]';
        }
    }

    setDBStatus(status) {
        if (!this.elements.dbText) return;
        this.elements.dbText.textContent = status;
        
        const isError = status === 'ERROR';
        const isSyncing = status === 'SYNCING';

        if (this.elements.dbBadge) {
            this.elements.dbBadge.className = `flex items-center gap-1.5 px-2.5 py-1 rounded-md ${
                isError ? 'bg-red-500/10 border border-red-500/20' : 
                isSyncing ? 'bg-yellow-500/10 border border-yellow-500/20' : 
                'bg-emerald-500/10 border border-emerald-500/20'
            }`;
        }
        
        if (this.elements.dbText) {
            this.elements.dbText.className = `text-[10px] font-black tracking-widest ${
                isError ? 'text-red-500' : isSyncing ? 'text-yellow-500' : 'text-emerald-500'
            }`;
        }
        
        if (this.elements.dbDot) {
            this.elements.dbDot.className = `w-1.5 h-1.5 rounded-full ${
                isError ? 'bg-red-500 animate-pulse' : isSyncing ? 'bg-yellow-500 animate-spin' : 'bg-emerald-500'
            }`;
        }
    }
}

let logger;

function updateFuckingStatus(activity, dbState = 'SYNCED', tech = 'READY', isError = false) {
    if (!logger) return;
    const type = isError ? 'red' : (activity === 'IDLE' ? 'green' : 'blue');
    logger.log(activity, tech, type);
    logger.setDBStatus(dbState);
}

let isRealtimeActive = false;
let lastPolledLogId = null;

function subscribeToCustomerErrors() {
    if (!sb) {
        console.warn('Supabase not fully initialized. Skipping realtime error monitoring.');
        return;
    }

    console.log('[Realtime] Subscribing to system logs...');
    const channel = sb.channel('admin-monitoring')
        .on('postgres_changes', { 
            event: 'INSERT', 
            table: 'system_logs', 
            schema: 'public' 
        }, (payload) => {
            handleIncomingLog(payload.new);
        })
        .subscribe((status) => {
            if (status === 'SUBSCRIBED') {
                isRealtimeActive = true;
                console.log('[Realtime] Successfully subscribed to live logs.');
            } else if (status === 'CHANNEL_ERROR') {
                isRealtimeActive = false;
                console.warn('[Realtime] Channel error. Falling back to Polling Mode...');
                startLogPolling();
            }
        });
}

function handleIncomingLog(data) {
    if (!data) return;
    
    // Prevent duplicates if both polling and realtime are active temporarily
    if (lastPolledLogId === data.id) return;
    lastPolledLogId = data.id;

    if (data.type === 'customer_error') {
        logger.log('CUSTOMER ERROR DETECTED', data.detail || data.title, 'red', data.title);
    } else if (data.type === 'info') {
        // Resolve previous errors if successful info arrives
        logger.log('CUSTOMER ACTIVITY SUCCESS', data.detail || data.title, 'green', data.title.replace('Failed', '').trim());
    }
}

function startLogPolling() {
    if (window.logPollingInterval) return;
    
    console.log('[Logs] Initializing Polling Fallback (10s intervals)...');
    logger.log('POLLING MODE', 'Realtime is disabled. Falling back to API polling.', 'blue');
    
    window.logPollingInterval = setInterval(async () => {
        // Stop polling if realtime has recovered
        if (isRealtimeActive) {
            console.log('[Logs] Realtime recovered. Stopping polling.');
            clearInterval(window.logPollingInterval);
            window.logPollingInterval = null;
            return;
        }
        
        try {
            const apiPath = window.location.origin + '/api/logs';
            const res = await fetch(apiPath);
            if (res.ok) {
                const logs = await res.json();
                if (logs && logs.length > 0) {
                    // Just look at the most recent one we haven't seen
                    const newest = logs[0];
                    if (newest.id !== lastPolledLogId) {
                        handleIncomingLog(newest);
                    }
                }
            }
        } catch (e) {
            // "Failed to fetch" usually means network is down or server is restarting.
            // We silence this to avoid flooding the console/log with transient errors.
            if (e.name !== 'TypeError' && !e.message.includes('fetch')) {
                console.error('Polling error:', e);
            }
        }
    }, 10000); 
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
    logger = new ActivityLogger();
    setupAdminEventListeners();
    await checkAdminAuth();
    
    // Subscribe to customer errors if possible
    subscribeToCustomerErrors();

    document.body.addEventListener('input', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            updateFuckingStatus('TYPING', 'SYNCED', 'Field: ' + e.target.id + ' | Value: ' + e.target.value.substring(0, 50) + (e.target.value.length > 50 ? '...' : ''), false);
        }
    });
}

document.addEventListener('DOMContentLoaded', initAdminApp);

async function initAdminData() {
    const fetchWithRetry = async (url, options = {}, retries = 3) => {
        for (let i = 0; i < retries; i++) {
            try {
                const res = await fetch(url, options);
                if (res.ok) return res;
                if (res.status === 404) return res; // Don't retry 404
            } catch (e) {
                if (i === retries - 1) throw e;
                await new Promise(r => setTimeout(r, 1500 * (i + 1))); // Exponential backoff
            }
        }
    };

    try {
        updateFuckingStatus('FETCHING', 'LOADING', 'CONNECTING...');
        const prodRes = await fetchWithRetry('/api/products');
        if (prodRes && prodRes.ok) {
            const data = await prodRes.json();
            if (Array.isArray(data)) {
                PRODUCTS = data;
            }
        }
        updateFuckingStatus('IDLE', 'SYNCED', 'READY');

        const orderRes = await fetchWithRetry('/api/orders');
        if (orderRes && orderRes.ok) {
            const data = await orderRes.json();
            if (Array.isArray(data)) {
                ORDERS = data;
            }
        }

        const sliderRes = await fetchWithRetry('/api/slider');
        if (sliderRes && sliderRes.ok) {
            const data = await sliderRes.json();
            if (Array.isArray(data)) {
                SLIDER_IMAGES = data.map(s => {
                    const url = new URL(s.url, window.location.origin);
                    const size = url.searchParams.get('sz');
                    return { ...s, size: size || '' };
                });
            }
        }

        const usersRes = await fetchWithRetry('/api/users');
        if (usersRes && usersRes.ok) {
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
        if (e.message.includes('fetch')) {
            console.warn('Network issue during init, retrying might solve it later.');
            updateFuckingStatus('IDLE', 'OFFLINE', 'SERVER WAKING UP...', true);
            // Optionally try again automatically after some time
            setTimeout(initAdminData, 5000);
        } else {
            console.error('API fetch failed:', e);
            updateFuckingStatus('IDLE', 'ERROR', 'INIT FAILED: ' + e.message, true);
        }
    }
}

async function checkAdminAuth() {
    const { data: { session } } = await sb.auth.getSession();
    
    // Listen for auth changes
    sb.auth.onAuthStateChange((event, session) => {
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
                const { data, error } = await sb.auth.signInWithPassword({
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
            await sb.auth.signOut();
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

    // Modal forms
    const addCustomerForm = document.getElementById('add-customer-form');
    if (addCustomerForm) {
        addCustomerForm.onsubmit = handleManualCustomerSubmit;
    }

    const addOrderForm = document.getElementById('add-order-form');
    if (addOrderForm) {
        addOrderForm.onsubmit = handleManualOrderSubmit;
    }

    // Product search in add order modal
    const productSearchInput = document.getElementById('product-search-input');
    if (productSearchInput) {
        productSearchInput.oninput = handleProductSearch;
    }

    // Status buttons in order modal
    const manualStatusBtns = document.querySelectorAll('#manual-order-status-buttons .status-btn');
    manualStatusBtns.forEach(btn => {
        btn.onclick = () => {
            manualStatusBtns.forEach(b => b.classList.remove('bg-zinc-800', 'text-white', 'border-primary'));
            manualStatusBtns.forEach(b => b.classList.add('bg-zinc-800/50', 'text-zinc-500', 'border-zinc-800'));
            
            btn.classList.remove('bg-zinc-800/50', 'text-zinc-500', 'border-zinc-800');
            btn.classList.add('bg-zinc-800', 'text-white', 'border-primary');
            btn.setAttribute('data-active', 'true');
        };
    });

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
    const sections = ['section-products', 'section-slider', 'section-storage', 'section-customers', 'section-dashboard-main', 'section-orders'];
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
    if (currentAdminSection === 'orders') renderAdminOrders();
    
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
    
    logger.log('SYNC_INITIATED', 'Preparing to commit all local changes to Supabase...', 'blue', 'SYNC_PRODUCTS');
    logger.setDBStatus('SYNCING');

    try {
        // 1. Save Products
        logger.log('SYNC_STEP', `Converting ${LOCAL_PRODUCTS.length} product payloads...`, 'blue', 'SYNC_PRODUCTS');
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

        logger.log('SYNC_STEP', 'Uploading products to Supabase...', 'blue', 'SYNC_PRODUCTS');
        const { error: prodError } = await sb.from('products').upsert(productData);
        if (prodError) throw prodError;

        // 2. Save Sliders
        logger.log('SYNC_STEP', 'Cleaning up old slider images configuration...', 'blue', 'SYNC_PRODUCTS');
        const { error: delSliderError } = await sb.from('slider_images').delete().neq('id', -1);
        if (delSliderError) throw delSliderError;

        if (LOCAL_SLIDER_IMAGES.length > 0) {
            logger.log('SYNC_STEP', `Inserting ${LOCAL_SLIDER_IMAGES.length} slider items...`, 'blue', 'SYNC_PRODUCTS');
            const sliderData = LOCAL_SLIDER_IMAGES.map(s => ({ url: s.url }));
            const { error: sliderError } = await sb.from('slider_images').insert(sliderData);
            if (sliderError) throw sliderError;
        }

        logger.log('SYNC_COMPLETED', 'All local changes successfully persisted to Supabase.', 'green', 'SYNC_PRODUCTS');
        logger.setDBStatus('SYNCED');
        
        await initAdminData();
        renderAdminProducts();
        renderAdminSlider();
        showToast('All changes have been successfully saved!', 'success');
        
    } catch (e) {
        console.error('Failed to sync products/sliders to API:', e);
        logger.log('SYNC_FAILED', `Synchronization error: ${e.message}`, 'red', 'SYNC_PRODUCTS');
        logger.setDBStatus('ERROR');
        showToast('Update failed: ' + e.message, 'error');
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

function showToast(message, isError = false) {
    const toast = document.createElement('div');
    toast.className = `fixed bottom-24 right-4 z-[9999] px-6 py-4 rounded-2xl shadow-xl font-bold flex items-center gap-3 animate-slide-up transform transition-all ${
        isError ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
    }`;
    toast.innerHTML = `
        <i data-lucide="${isError ? 'alert-circle' : 'check-circle'}" class="w-6 h-6"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-4');
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// --- Manual Entry Logic ---

window.openAddCustomerModal = function() {
    document.getElementById('add-customer-form').reset();
    document.getElementById('add-customer-modal').classList.remove('hidden');
}

window.closeAddCustomerModal = function() {
    document.getElementById('add-customer-modal').classList.add('hidden');
}

async function handleManualCustomerSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('manual-cus-name').value;
    const phone = document.getElementById('manual-cus-phone').value;

    if (!phone) {
        alert('WhatsApp Number is required.');
        return;
    }

    updateFuckingStatus('SYNC_DB', 'WRITING', `Checking customer existence: ${phone}`);

    try {
        // Check if exists
        let query = sb.from('users').select('*');
        query = query.eq('phone', phone);

        const { data: existingUsers, error: fetchError } = await query;
        if (fetchError) throw fetchError;

        let userToUse = null;

        if (existingUsers && existingUsers.length > 0) {
            userToUse = existingUsers[0];
            updateFuckingStatus('IDLE', 'SYNCED', 'Using existing customer found in DB.');
        } else {
            // Create new
            updateFuckingStatus('SYNC_DB', 'WRITING', 'Creating new user row...');
            const { data: newUser, error: insertError } = await sb.from('users').insert({
                name,
                email: null,
                phone: phone,
                password: null,
                created_at: new Date().toISOString()
            }).select();

            if (insertError) throw insertError;
            userToUse = newUser[0];
            updateFuckingStatus('IDLE', 'SYNCED', 'New customer created successfully.');
        }

        // Close this modal and open add order modal
        closeAddCustomerModal();
        await refreshAdminData();
        openManualOrderForCustomer(null, userToUse.phone, userToUse.name, userToUse.id);

    } catch (err) {
        console.error('Customer entry failed:', err);
        updateFuckingStatus('SYNC_DB', 'ERROR', 'Customer Save Error: ' + err.message, true);
        alert('Failed to save customer. See status bar.');
    }
}

let currentManualOrderItems = [];
let currentManualOrderCustomer = null;

window.openManualOrderForCustomer = function(email, phone, name, userId = null) {
    currentManualOrderCustomer = { email, phone, name, userId };
    currentManualOrderItems = [];
    
    document.getElementById('order-cus-name').textContent = name;
    document.getElementById('order-cus-phone').textContent = phone || 'N/A';
    
    document.getElementById('add-order-form').reset();
    document.getElementById('selected-products-list').innerHTML = `
        <div class="text-center py-8 text-zinc-600 border-2 border-dashed border-zinc-800 rounded-2xl italic text-sm">
            No products selected. Search above to add.
        </div>
    `;
    document.getElementById('manual-order-total-display').textContent = '0';
    
    // Reset status buttons
    const btns = document.querySelectorAll('#manual-order-status-buttons .status-btn');
    btns.forEach(b => {
        b.classList.remove('bg-zinc-800', 'text-white', 'border-primary');
        b.classList.add('bg-zinc-800/50', 'text-zinc-500', 'border-zinc-800');
        b.removeAttribute('data-active');
    });
    // Set default status to Pending
    const pendingBtn = document.querySelector('#manual-order-status-buttons .status-btn[data-status="Pending"]');
    if (pendingBtn) pendingBtn.click();
    
    document.getElementById('add-order-modal').classList.remove('hidden');
}

window.closeAddOrderModal = function() {
    document.getElementById('add-order-modal').classList.add('hidden');
}

function handleProductSearch(e) {
    const term = e.target.value.toLowerCase();
    const results = document.getElementById('product-search-results');
    
    if (!term) {
        results.classList.add('hidden');
        return;
    }
    
    const filtered = PRODUCTS.filter(p => p.name.toLowerCase().includes(term));
    if (filtered.length === 0) {
        results.innerHTML = '<p class="text-zinc-500 text-xs p-2 italic">No products found.</p>';
    } else {
        results.innerHTML = filtered.map(p => `
            <div onclick="addSelectedProduct('${p.id}')" class="flex items-center gap-3 p-2 hover:bg-zinc-800 rounded-lg cursor-pointer group transition-colors">
                <img src="${p.image}" class="w-8 h-8 object-cover rounded border border-zinc-700/50">
                <div class="flex-1">
                    <p class="text-xs font-bold text-zinc-300 group-hover:text-primary">${p.name}</p>
                    <p class="text-[10px] text-zinc-500">Tk ${p.price}</p>
                </div>
                <i data-lucide="plus-circle" class="w-4 h-4 text-zinc-600 group-hover:text-primary"></i>
            </div>
        `).join('');
        if (window.lucide) lucide.createIcons();
    }
    results.classList.remove('hidden');
}

window.addSelectedProduct = function(productId) {
    const p = PRODUCTS.find(prod => prod.id.toString() === productId.toString());
    if (!p) return;
    
    // Check if already in list
    const existing = currentManualOrderItems.find(item => item.id === p.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        currentManualOrderItems.push({
            id: p.id,
            name: p.name,
            price: p.price,
            quantity: 1
        });
    }
    
    document.getElementById('product-search-input').value = '';
    document.getElementById('product-search-results').classList.add('hidden');
    renderSelectedProducts();
}

function renderSelectedProducts() {
    const list = document.getElementById('selected-products-list');
    if (currentManualOrderItems.length === 0) {
        list.innerHTML = `
            <div class="text-center py-8 text-zinc-600 border-2 border-dashed border-zinc-800 rounded-2xl italic text-sm">
                No products selected. Search above to add.
            </div>
        `;
    } else {
        list.innerHTML = currentManualOrderItems.map((item, index) => `
            <div class="bg-zinc-800 border border-zinc-700/50 rounded-2xl p-4 flex items-center justify-between">
                <div class="flex-1">
                    <p class="text-sm font-bold text-white">${item.name}</p>
                    <p class="text-xs text-zinc-500">Tk ${item.price} each</p>
                </div>
                <div class="flex items-center gap-4">
                    <div class="flex items-center gap-2 bg-zinc-900 rounded-xl border border-zinc-700 p-1">
                        <button type="button" onclick="updateItemQty(${index}, -1)" class="w-8 h-8 rounded-lg hover:bg-zinc-800 flex items-center justify-center"><i data-lucide="minus" class="w-4 h-4"></i></button>
                        <span class="w-8 text-center font-black">${item.quantity}</span>
                        <button type="button" onclick="updateItemQty(${index}, 1)" class="w-8 h-8 rounded-lg hover:bg-zinc-800 flex items-center justify-center"><i data-lucide="plus" class="w-4 h-4"></i></button>
                    </div>
                    <button type="button" onclick="removeItemFromOrder(${index})" class="text-red-500 p-2 hover:bg-red-500/10 rounded-lg"><i data-lucide="trash-2" class="w-5 h-5"></i></button>
                </div>
            </div>
        `).join('');
    }
    
    if (window.lucide) lucide.createIcons();
    
    // Update Total
    const total = currentManualOrderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    document.getElementById('manual-order-total-display').textContent = total.toLocaleString();
}

window.updateItemQty = function(index, delta) {
    currentManualOrderItems[index].quantity += delta;
    if (currentManualOrderItems[index].quantity < 1) currentManualOrderItems[index].quantity = 1;
    renderSelectedProducts();
}

window.removeItemFromOrder = function(index) {
    currentManualOrderItems.splice(index, 1);
    renderSelectedProducts();
}

async function handleManualOrderSubmit(e) {
    e.preventDefault();
    if (currentManualOrderItems.length === 0) {
        alert('Please select at least one product.');
        return;
    }

    const paymentMethod = document.getElementById('manual-order-payment').value;
    const txnId = document.getElementById('manual-order-txn').value;
    const statusBtn = document.querySelector('#manual-order-status-buttons .status-btn[data-active="true"]');
    const status = statusBtn ? statusBtn.getAttribute('data-status') : 'Pending';

    const total = currentManualOrderItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    const orderData = {
        customer_name: currentManualOrderCustomer.name,
        customer_email: null,
        customer_phone: currentManualOrderCustomer.phone || null,
        items: JSON.stringify(currentManualOrderItems),
        total: total,
        paymentMethod: paymentMethod,
        transactionId: txnId,
        status: status,
        date: new Date().toISOString(),
        user_id: currentManualOrderCustomer.userId || null,
        manual_entry: true
    };

    logger.log('ACTION_INIT', `SAVING MANUAL ORDER: ${orderData.customer_name} (Tk ${total})`, 'blue');
    logger.setDBStatus('SYNCING');

    try {
        const { data, error } = await sb.from('orders').insert(orderData).select();
        if (error) throw error;

        logger.log('ORDER_CREATED', `Order #${data[0].id} created for ${orderData.customer_name}`, 'green');
        logger.log('ACTION_DETAIL', `DB updated ✓ | Total: Tk ${total} | Items: ${currentManualOrderItems.length}`, 'blue');
        logger.setDBStatus('SYNCED');

        showToast('Order created successfully ✓');
        
        closeAddOrderModal();
        await refreshAdminData();
        
        // WhatsApp Redirect if Confirmed
        if (status === 'Confirmed') {
            const customerPhone = currentManualOrderCustomer.phone;
            if (customerPhone) {
                const cleanPhone = customerPhone.replace(/[^0-9]/g, '');
                const msg = `আসসালামু আলাইকুম ${currentManualOrderCustomer.name} ভাই/আপু! \nআপনার অর্ডারটি confirmed হয়েছে। \nখুব শীঘ্রই আপনি আপনার সাবস্ক্রিপশনের বিস্তারিত তথ্য পেয়ে যাবেন। \nধন্যবাদ EasySub-এ অর্ডার করার জন্য! 🎉\n- EasySub Team`;
                const encodedMsg = encodeURIComponent(msg);
                window.open(`https://wa.me/${cleanPhone}?text=${encodedMsg}`, '_blank');
            }
        }

    } catch (err) {
        console.error('Order creation failed:', err);
        updateFuckingStatus('SYNC_DB', 'ERROR', 'Order Save Error: ' + err.message, true);
        alert('Failed to create order. See status bar.');
    }
}

// Update renderAdminOrders to show manual badge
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
        container.innerHTML = '<p class="text-center text-zinc-500 py-10 font-bold">No orders found.</p>';
        return;
    }

    container.innerHTML = filteredOrders.map(order => {
        const phone = order.customer.whatsapp || order.customer.phone || 'N/A';
        const orderIdShort = order.id.toString().slice(-6);

        // Status Buttons (PENDING, CONFIRMED, ABANDONED only)
        const statuses = ['Pending', 'Confirmed', 'Abandoned'];
        const statusButtons = statuses.map(s => {
            const isActive = order.status === s;
            let btnClass = '';
            
            if (isActive) {
                if (s === 'Pending') btnClass = 'bg-yellow-500 text-black border-yellow-500';
                else if (s === 'Confirmed') btnClass = 'bg-emerald-500 text-black border-emerald-500';
                else if (s === 'Abandoned') btnClass = 'bg-zinc-700 text-white border-zinc-700';
            } else {
                btnClass = 'bg-transparent text-zinc-600 border-zinc-800 hover:border-zinc-700 hover:text-zinc-400';
            }

            return `
                <button onclick="updateOrderStatus('${order.id}', '${s}')" class="w-full h-12 rounded-xl font-bold border flex items-center justify-center gap-2 transition-all active:scale-95 ${btnClass}">
                    <span>${s.toUpperCase()}</span>
                </button>
            `;
        }).join('');

        return `
        <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 mb-5 shadow-sm overflow-hidden relative">
            ${order.manual_entry ? '<div class="absolute top-0 right-0 px-3 py-1 bg-yellow-500/10 text-yellow-500 text-[8px] font-black uppercase tracking-[0.2em] border-l border-b border-yellow-500/20 rounded-bl-xl">Manual Entry</div>' : ''}
            <div class="flex justify-between items-start mb-6">
                <div>
                    <h3 class="font-black text-2xl text-white mb-1">${order.customer.name}</h3>
                    <div class="flex items-center gap-2">
                        <h4 class="font-bold text-lg text-zinc-400">#${orderIdShort}</h4>
                        <span class="text-[10px] bg-zinc-800 text-zinc-600 px-2 py-0.5 rounded font-bold uppercase tracking-widest border border-zinc-700/50">${order.id}</span>
                    </div>
                </div>
                <div class="text-right">
                    <p class="text-[11px] text-zinc-500 font-medium">${new Date(order.date).toLocaleString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
            </div>

            <div class="space-y-6">
                <!-- Contact Info -->
                <div class="bg-zinc-950/50 rounded-2xl p-4 border border-zinc-800/50">
                    <div class="flex items-center gap-2 mb-3 text-[10px] text-zinc-500 font-black uppercase tracking-widest">
                        <i data-lucide="user" class="w-3 h-3"></i>
                        Contact Information (Click to copy)
                    </div>
                    <div class="grid grid-cols-1 gap-4">
                        <div onclick="copyToClipboard('${phone}', 'WhatsApp copied!')" class="cursor-pointer group">
                            <p class="text-zinc-600 text-[10px] font-bold uppercase mb-1">WhatsApp</p>
                            <p class="text-zinc-300 font-medium group-hover:text-primary transition-colors">${phone}</p>
                        </div>
                    </div>
                </div>

                <!-- Items -->
                <div class="bg-zinc-950/50 rounded-2xl p-4 border border-zinc-800/50">
                    <div class="flex items-center gap-2 mb-3 text-[10px] text-zinc-500 font-black uppercase tracking-widest">
                        <i data-lucide="shopping-bag" class="w-3 h-3"></i>
                        Items
                    </div>
                    <div class="space-y-3">
                        ${order.items.map(item => `
                            <div class="flex justify-between items-center">
                                <div class="flex items-center gap-3">
                                    <div class="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0"></div>
                                    <span class="text-zinc-300 font-medium">${item.name}</span>
                                    <span class="text-[10px] bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded font-black">X${item.quantity}</span>
                                </div>
                                <span class="font-black text-white">Tk ${item.price * item.quantity}</span>
                            </div>
                        `).join('')}
                        <div class="pt-3 mt-1 border-t border-zinc-800/50 flex justify-between items-center">
                            <span class="text-xs font-black text-zinc-500 uppercase tracking-widest">Total</span>
                            <span class="text-xl font-black text-emerald-400">Tk ${order.total}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Status Buttons -->
            <div class="mt-6 pt-6 border-t border-zinc-800">
                <p class="text-[10px] text-zinc-600 font-black uppercase tracking-widest mb-3">Order Status</p>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    ${statusButtons}
                </div>
            </div>
        </div>
    `}).join('');
    
    if (window.lucide) window.lucide.createIcons();
}

window.copyToClipboard = function(text, message) {
    if (!text || text === 'N/A') return;
    navigator.clipboard.writeText(text).then(() => {
        showToast(message || 'Copied to clipboard!');
    });
}

window.confirmCancelOrder = function(orderId) {
    const orderIdShort = orderId.toString().slice(-6);
    if (confirm(`Are you sure you want to cancel Order #${orderIdShort}?`)) {
        updateOrderStatus(orderId, 'Cancelled');
    }
}

async function updateOrderStatus(orderId, newStatus) {
    const orderIndex = ORDERS.findIndex(o => o.id == orderId); 
    if (orderIndex === -1) return;
    
    const currentOrder = ORDERS[orderIndex];
    if (currentOrder.status === newStatus) return;

    const updatePayload = { 
        status: newStatus,
        updated_at: new Date().toISOString()
    };
    
    const orderIdShort = orderId.toString().slice(-6);
    logger.log('STATUS_UPDATE', `Order #${orderIdShort} → ${newStatus.toUpperCase()}`, 'blue');
    logger.setDBStatus('SYNCING');

    try {
        const { data, error } = await sb.from('orders').update(updatePayload).eq('id', orderId);
        if (error) throw error;
        
        // Update local state
        ORDERS[orderIndex].status = newStatus;
        
        logger.log('STATUS_UPDATED', `Order #${orderIdShort} is now ${newStatus.toUpperCase()}`, 'green');
        logger.log('ACTION_DETAIL', `Customer: ${currentOrder.customer.name} | Status changed successfully.`, 'blue');
        logger.setDBStatus('SYNCED');

        showToast(`Order status updated to ${newStatus} ✓`);

        // Handle WhatsApp Notification if CONFIRMED
        if (newStatus === 'Confirmed') {
            const customerPhone = currentOrder.customer.whatsapp || currentOrder.customer.phone;
            const customerName = currentOrder.customer.name;

            if (customerPhone) {
                const cleanPhone = customerPhone.replace(/[^0-9]/g, '');
                
                // Bengali confirmation message
                const msg = `আসসালামু আলাইকুম ${customerName} ভাই/আপু! \nআপনার অর্ডারটি confirmed হয়েছে। \nখুব শীঘ্রই আপনি আপনার সাবস্ক্রিপশনের বিস্তারিত তথ্য পেয়ে যাবেন। \nধন্যবাদ EasySub-এ অর্ডার করার জন্য! 🎉\n- EasySub Team`;
                const encodedMsg = encodeURIComponent(msg);
                
                window.open(`https://wa.me/${cleanPhone}?text=${encodedMsg}`, '_blank');
                updateFuckingStatus('IDLE', 'SUCCESS', `WhatsApp opened for ${customerName}`);
            } else {
                showToast("Status updated. No phone number found.", true);
            }
        }

        // Refresh UI
        renderAdminDashboard();
        if (currentAdminSection === 'orders') {
            renderAdminOrders();
        } else if (currentAdminSection === 'customers') {
            renderAdminCustomers();
            if (document.getElementById('user-profile-modal') && !document.getElementById('user-profile-modal').classList.contains('hidden')) {
                openUserProfile(currentOrder.customer.phone);
            }
        }

    } catch(e) {
        console.error('Order update failed', e);
        updateFuckingStatus('SYNC_DB', 'ERROR', `DB: ERROR — retry (#${orderIdShort})`);
        showToast(`Failed to update order status: ${e.message}`, true);
        
        // Re-render to revert visual state
        if (currentAdminSection === 'orders') renderAdminOrders();
    }
}

function renderAdminCustomers() {
    const list = document.getElementById('admin-customers-list');
    const searchInput = document.getElementById('admin-customers-search');
    const filterSelect = document.getElementById('admin-customers-filter');
    if (!list) return;

    // We have USERS (from users table) and ORDERS
    // We want to merge data: user details from users table + order stats from orders table
    const customerMap = new Map();

    // Initialize map with all registered users
    USERS.forEach(u => {
        const key = u.phone;
        if (key) {
            customerMap.set(key, { 
                ...u, 
                order_count: 0, 
                total_spent: 0,
                last_order_date: null
            });
        }
    });

    // Layer on order stats
    ORDERS.forEach(o => {
        if (!o.customer) return;
        const key = o.customer.phone;
        if (!key) return;

        if (!customerMap.has(key)) {
            // User not in users table yet (organic checkout without registration)
            customerMap.set(key, { 
                ...o.customer, 
                order_count: 0, 
                total_spent: 0,
                last_order_date: null
            });
        }
        
        let c = customerMap.get(key);
        c.order_count += 1;
        if (o.status === 'Confirmed') {
            c.total_spent += (o.total || 0);
        }
        const orderDate = new Date(o.date);
        if (!c.last_order_date || orderDate > new Date(c.last_order_date)) {
            c.last_order_date = o.date;
        }
    });

    let customers = Array.from(customerMap.values());
    USERS = customers; // Sync global USERS
    
    // Recalculate Tags
    customers.forEach(c => {
        if (c.order_count >= 5 || c.total_spent > 5000) c.tag = 'VIP';
        else if (c.order_count >= 2) c.tag = 'RETURNING';
        else if (c.order_count === 1) c.tag = 'NEW';
        else if (c.order_count === 0) c.tag = 'POTENTIAL';
        
        // Simple suspicion check: multiple names for same contact
        const names = ORDERS.filter(o => o.customer.phone && o.customer.phone === c.phone)
                            .map(o => o.customer.name);
        if (new Set(names).size > 2) c.tag = 'SUSPICIOUS';
    });

    const searchTerm = (searchInput ? searchInput.value : '').toLowerCase();
    const filterTerm = (filterSelect ? filterSelect.value : 'all').toLowerCase();

    const filtered = customers.filter(u => {
        const matchesSearch = (u.name && u.name.toLowerCase().includes(searchTerm)) || 
                              (u.phone && u.phone.includes(searchTerm));
        
        const matchesFilter = filterTerm === 'all' || (u.tag && u.tag.toLowerCase() === filterTerm);
        
        return matchesSearch && matchesFilter;
    });

    if (filtered.length === 0) {
        list.innerHTML = '<p class="text-center col-span-full text-zinc-500 py-10">No customers found.</p>';
        return;
    }

    list.innerHTML = filtered.map(u => {
        const tagColors = {
            'VIP': 'bg-primary/20 text-primary border-primary/30',
            'RETURNING': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
            'NEW': 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
            'POTENTIAL': 'bg-zinc-800 text-zinc-500 border-zinc-700',
            'SUSPICIOUS': 'bg-red-500/10 text-red-500 border-red-500/20'
        };

        return `
        <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 hover:border-primary transition-all group relative overflow-hidden">
            <div class="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button onclick="event.stopPropagation(); openManualOrderForCustomer(null, '${u.phone || ''}', '${u.name.replace(/'/g, "\\'")}')" class="p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 shadow-lg shadow-emerald-600/20">
                    <i data-lucide="plus-circle" class="w-5 h-5"></i>
                 </button>
            </div>
            <div class="flex items-center gap-4 mb-4" onclick="openUserProfile('${u.phone}')">
                <div class="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center font-black text-xl text-primary border border-zinc-700/50">
                    ${u.name ? u.name[0].toUpperCase() : 'U'}
                </div>
                <div>
                    <h4 class="font-black text-white text-lg">${u.name}</h4>
                    <p class="text-xs text-zinc-500 font-bold uppercase tracking-widest">${u.phone}</p>
                </div>
            </div>
            <div class="flex flex-wrap gap-2 mb-4">
                <span class="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${tagColors[u.tag] || tagColors['POTENTIAL']}">${u.tag || 'NEW'}</span>
                ${u.password === null ? '<span class="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border border-yellow-500/30 bg-yellow-500/5 text-yellow-500/80">Manual Entry</span>' : ''}
            </div>
            <div class="grid grid-cols-2 gap-4 border-t border-zinc-800/50 pt-4" onclick="openUserProfile('${u.phone}')">
                <div>
                    <p class="text-[9px] text-zinc-600 font-bold uppercase tracking-widest mb-1">Spent</p>
                    <p class="font-black text-emerald-400">Tk ${u.total_spent || 0}</p>
                </div>
                <div class="text-right">
                    <p class="text-[9px] text-zinc-600 font-bold uppercase tracking-widest mb-1">Orders</p>
                    <p class="font-black text-white">${u.order_count || 0}</p>
                </div>
            </div>
        </div>
    `}).join('');

    if(window.lucide) window.lucide.createIcons();
}

function openUserProfile(idOrPhone) {
    const user = USERS.find(u => u.id === idOrPhone || u.phone === idOrPhone) || 
                 ORDERS.find(o => o.customer.phone === idOrPhone)?.customer;
    
    if (!user) return;
    
    document.getElementById('user-profile-name').textContent = user.name;
    document.getElementById('user-profile-phone').textContent = user.phone || 'N/A';
    
    // Add Order button in profile
    const badgeContainer = document.getElementById('user-profile-badges');
    badgeContainer.innerHTML = `
        <button onclick="openManualOrderForCustomer(null, '${user.phone || ''}', '${user.name.replace(/'/g, "\\'")}')" class="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-xs hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/20">
            <i data-lucide="plus-circle" class="w-4 h-4"></i> Add Order
        </button>
    `;

    const userOrders = ORDERS.filter(o => user.phone && o.customer.phone === user.phone).sort((a,b) => new Date(b.date) - new Date(a.date));

    const ordersTable = document.getElementById('user-profile-orders-table');
    if (userOrders.length === 0) {
        ordersTable.innerHTML = '<tr><td colspan="5" class="py-4 px-4 text-center text-zinc-500">No orders found.</td></tr>';
    } else {
        ordersTable.innerHTML = userOrders.map(o => `
            <tr>
                <td class="py-3 px-4 text-zinc-300 font-bold">#${o.id.toString().slice(-6)}</td>
                <td class="py-3 px-4 text-zinc-400">${new Date(o.date).toLocaleDateString()}</td>
                <td class="py-3 px-4 font-bold text-white">Tk ${o.total}</td>
                <td class="py-3 px-4">
                    <span class="px-2 py-0.5 text-[10px] font-black uppercase rounded ${
                        o.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500' :
                        o.status === 'Confirmed' ? 'bg-emerald-500/10 text-emerald-400' :
                        'bg-zinc-800 text-zinc-500'
                    }">${o.status}</span>
                </td>
                <td class="py-3 px-4 text-right">
                    <div class="flex gap-2 justify-end">
                        <button onclick="updateOrderStatus('${o.id}', 'Pending')" class="p-1 hover:text-primary transition-colors"><i data-lucide="rotate-ccw" class="w-4 h-4"></i></button>
                        <button onclick="updateOrderStatus('${o.id}', 'Confirmed')" class="p-1 hover:text-emerald-400 transition-colors"><i data-lucide="check-circle" class="w-4 h-4"></i></button>
                        <button onclick="updateOrderStatus('${o.id}', 'Abandoned')" class="p-1 hover:text-red-400 transition-colors"><i data-lucide="user-minus" class="w-4 h-4"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    const modal = document.getElementById('user-profile-modal');
    modal.classList.remove('hidden');
    if (window.lucide) window.lucide.createIcons();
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
    
    let totalRevenue = 0;
    let todayRevenue = 0;
    let monthRevenue = 0;
    let confirmedCount = 0;
    let pendingCount = 0;
    let abandonedCount = 0;

    const productSales = {};

    ORDERS.forEach(order => {
        if (order.status === 'Confirmed') {
            totalRevenue += (order.total || 0);
            confirmedCount++;
            
            const d = new Date(order.date);
            if (d >= today) todayRevenue += (order.total || 0);
            if (d >= thisMonth) monthRevenue += (order.total || 0);

            const items = Array.isArray(order.items) ? order.items : [];
            items.forEach(item => {
                productSales[item.name] = (productSales[item.name] || 0) + (item.quantity || 1);
            });
        } else if (order.status === 'Pending') {
            pendingCount++;
        } else if (order.status === 'Abandoned') {
            abandonedCount++;
        }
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

    statsContainer.innerHTML = `
        <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
            <p class="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Total Sales (Confirmed)</p>
            <h4 class="text-3xl font-black text-white">Tk ${totalRevenue.toLocaleString()}</h4>
            <div class="flex gap-4 mt-4 pt-4 border-t border-zinc-800/50">
                <div>
                    <p class="text-zinc-500 text-[9px] font-bold uppercase">Today</p>
                    <p class="text-emerald-400 font-bold">Tk ${todayRevenue}</p>
                </div>
                <div>
                    <p class="text-zinc-500 text-[9px] font-bold uppercase">This Month</p>
                    <p class="text-primary font-bold">Tk ${monthRevenue}</p>
                </div>
            </div>
        </div>
        <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
            <p class="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Confirmed</p>
            <h4 class="text-3xl font-black text-emerald-400">${confirmedCount}</h4>
            <p class="text-zinc-500 text-xs mt-2 font-medium">Orders processed</p>
        </div>
        <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
            <p class="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Pending</p>
            <h4 class="text-3xl font-black text-yellow-500">${pendingCount}</h4>
            <p class="text-zinc-500 text-xs mt-2 font-medium">Requires attention</p>
        </div>
        <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
            <p class="text-zinc-500 text-[10px] font-black uppercase tracking-widest mb-2">Abandoned</p>
            <h4 class="text-3xl font-black text-zinc-500">${abandonedCount}</h4>
            <p class="text-zinc-500 text-xs mt-2 font-medium">Lost sessions</p>
        </div>
    `;

    contentContainer.innerHTML = `
        <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
            <h4 class="font-black text-lg text-white mb-6 uppercase tracking-wider flex items-center gap-2">
                <i data-lucide="bar-chart-3" class="w-5 h-5 text-primary"></i> Top Sellers
            </h4>
            <div class="space-y-4">
                ${topProducts.map(([name, count], i) => `
                    <div class="flex items-center justify-between group">
                        <div class="flex items-center gap-3">
                            <span class="text-zinc-600 font-bold text-xs">#${i+1}</span>
                            <span class="text-zinc-300 font-bold text-sm">${name}</span>
                        </div>
                        <span class="bg-zinc-800 text-zinc-400 px-3 py-1 rounded-xl text-[10px] font-black tracking-widest border border-zinc-700/50">${count} SOLD</span>
                    </div>
                `).join('')}
                ${topProducts.length === 0 ? '<p class="text-zinc-600 text-center py-10 italic">No data yet.</p>' : ''}
            </div>
        </div>
        <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-sm">
            <h4 class="font-black text-lg text-white mb-6 uppercase tracking-wider flex items-center gap-2">
                <i data-lucide="clock" class="w-5 h-5 text-yellow-500"></i> Recent Activity
            </h4>
            <div class="space-y-4">
                ${ORDERS.slice(-5).reverse().map(o => `
                    <div class="flex items-center justify-between border-b border-zinc-800/30 pb-3 last:border-0 last:pb-0 group">
                        <div>
                            <p class="font-bold text-zinc-200">${o.customer.name}</p>
                            <p class="text-[10px] text-zinc-600 uppercase font-black tracking-widest">Order #${o.id.toString().slice(-6)} • Tk ${o.total}</p>
                        </div>
                        <span class="text-[9px] font-black uppercase px-2 py-1 rounded border border-zinc-800 ${
                            o.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 
                            o.status === 'Confirmed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                            'bg-zinc-950 text-zinc-600'
                        }">${o.status}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    if (window.lucide) window.lucide.createIcons();
}

// ======================================
// APP VERSIONS MANAGEMENT
// ======================================

async function pushNewVersion() {
    const btn = document.getElementById('av_push_btn');
    if (!btn || btn.disabled) return;
    
    updateFuckingStatus('⏳ আপডেট পুশ হচ্ছে...', 'LOADING', 'Pushing new app version to clients...', false);
    
    btn.innerHTML = '<i data-lucide="loader" class="w-6 h-6 animate-spin"></i> PUSHING...';
    btn.disabled = true;
    
    try {
        // Fetch current version
        const { data: latestVersionData, error: checkError } = await window.supabase
            .from('app_versions')
            .select('version')
            .order('released_at', { ascending: false })
            .limit(1)
            .maybeSingle();

        if (checkError && checkError.code !== '42P01') {
            updateFuckingStatus('❌ পুশ ব্যর্থ: ' + checkError.message, 'ERROR', checkError.message, true);
            throw checkError;
        }

        let currentVersion = '1.00';
        if (latestVersionData && latestVersionData.version) {
            currentVersion = latestVersionData.version;
        }

        const parts = currentVersion.split('.');
        let major = parseInt(parts[0]) || 1;
        let minor = parseInt(parts[1]) || 0;
        minor = minor + 1;
        let newVersion;
        if (minor >= 100) {
            newVersion = (major + 1).toString() + '.00';
        } else {
            newVersion = major + '.' + minor.toString().padStart(2, '0');
        }
        
        const { error } = await window.supabase
            .from('app_versions')
            .insert({
                version: newVersion,
                released_at: new Date().toISOString()
            });
            
        if (!error) {
            updateFuckingStatus(`✅ ${newVersion} সফলভাবে পুশ হয়েছে!`, 'SYNCED', 'Version deployed', false);
            await fetchVersionStats();
        } else {
            updateFuckingStatus('❌ পুশ ব্যর্থ: ' + error.message, 'ERROR', error.message, true);
        }
    } catch (error) {
        console.error('Error deploying version:', error.message);
    } finally {
        btn.innerHTML = '<i data-lucide="upload-cloud" class="w-6 h-6"></i> PUSH UPDATE NOW';
        btn.disabled = false;
        if (window.lucide) window.lucide.createIcons();
    }
}

async function fetchVersionStats() {
    try {
        updateFuckingStatus('🔄 রিফ্রেশ হচ্ছে...', 'LOADING', 'Fetching version stats', false);
        updateFuckingStatus('📡 ডিভাইস ডেটা লোড হচ্ছে...', 'LOADING', 'Fetching stats...', false);

        // 1. Get latest version
        const { data: latestVersionData, error: vError } = await window.supabase
            .from('app_versions')
            .select('version, released_at')
            .order('released_at', { ascending: false })
            .limit(1)
            .maybeSingle();

        if (vError && vError.code !== '42P01') {
            updateFuckingStatus('❌ ডেটা লোড ব্যর্থ', 'ERROR', vError.message, true);
            throw vError;
        }

        const latestVersion = latestVersionData ? latestVersionData.version : null;
        
        const liveVersionEl = document.getElementById('current-live-version-text');
        if (liveVersionEl) {
            if (latestVersionData && latestVersionData.released_at) {
                const dateOptions = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
                const formattedDate = new Date(latestVersionData.released_at).toLocaleString('en-GB', dateOptions);
                liveVersionEl.innerHTML = `বর্তমান ভার্সন: ${latestVersion}<br><span class="text-xs text-zinc-500 mt-1 block">রিলিজ তারিখ: ${formattedDate}</span>`;
            } else {
                liveVersionEl.innerHTML = "এখনো কোনো ডিভাইস ট্র্যাক হয়নি";
            }
        }

        if (!latestVersion) {
            document.getElementById('versions-up-to-date-count').textContent = '0';
            document.getElementById('versions-outdated-count').textContent = '0';
            updateFuckingStatus('✅ ডেটা লোড সফল — নতুন: 0 জন, পুরনো: 0 জন', 'SYNCED', 'No versions found.', false);
            return;
        }

        // 2. Get device stats
        const { count: totalCount, error: countError } = await window.supabase
            .from('device_sessions')
            .select('*', { count: 'exact', head: true });

        if (countError && countError.code !== '42P01') {
            updateFuckingStatus('❌ ডেটা লোড ব্যর্থ', 'ERROR', countError.message, true);
            throw countError;
        }

        if (totalCount === 0 || totalCount === null) {
            document.getElementById('versions-up-to-date-count').textContent = '0';
            document.getElementById('versions-outdated-count').textContent = '0';
            
            if (liveVersionEl) liveVersionEl.textContent = "এখনো কোনো ডিভাইস ট্র্যাক হয়নি";

            updateFuckingStatus('✅ ডেটা লোড সফল — নতুন: 0 জন, পুরনো: 0 জন', 'SYNCED', 'Stats loaded.', false);
            return;
        }

        const { count: upToDateCount, error: upToDateError } = await window.supabase
            .from('device_sessions')
            .select('*', { count: 'exact', head: true })
            .eq('version', latestVersion);

        const { count: outdatedCount, error: outdatedError } = await window.supabase
            .from('device_sessions')
            .select('*', { count: 'exact', head: true })
            .neq('version', latestVersion);

        if (upToDateError) {
             updateFuckingStatus('❌ ডেটা লোড ব্যর্থ', 'ERROR', upToDateError.message, true);
             throw upToDateError;
        }
        if (outdatedError) {
             updateFuckingStatus('❌ ডেটা লোড ব্যর্থ', 'ERROR', outdatedError.message, true);
             throw outdatedError;
        }

        const upCount = upToDateCount || 0;
        const outCount = outdatedCount || 0;

        document.getElementById('versions-up-to-date-count').textContent = upCount;
        document.getElementById('versions-outdated-count').textContent = outCount;

        updateFuckingStatus(`✅ ডেটা লোড সফল — নতুন: ${upCount} জন, পুরনো: ${outCount} জন`, 'SYNCED', 'Stats loaded.', false);

    } catch (err) {
        console.error('Failed to fetch version stats:', err.message);
        updateFuckingStatus('❌ ডেটা লোড ব্যর্থ', 'ERROR', err.message, true);
    }
}

const originalShowSection = window.showSection;
window.showSection = function(sectionId) {
    if (typeof originalShowSection === 'function') {
        originalShowSection(sectionId);
    }
    
    if (sectionId === 'versions') {
        fetchVersionStats();
    }
};

