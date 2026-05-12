let adminStorageImages = [];
let selectedStorageImages = [];
let currentUploadFile = null;

// Call this on Dashboard init or when Storage section opens
async function loadStorageImages() {
    try {
        const { data, error } = await window.supabase.storage.from('Images').list();

        let files = [];
        if (error) {
            console.warn('Storage list error (bucket might not exist or be empty)', error);
            // Don't return, we can still show external images!
        } else if (data) {
            files = data.filter(f => f.name !== '.emptyFolderPlaceholder');
            files = files.filter(f => f.metadata); // ensure it's a file
        }

        // We need to fetch public URLs
        adminStorageImages = files.map(f => {
            const { data: { publicUrl } } = window.supabase.storage.from('Images').getPublicUrl(f.name);
            return {
                name: f.name,
                size: f.metadata.size, // bytes
                created_at: f.created_at,
                mimetype: f.metadata.mimetype,
                url: publicUrl,
                isExternal: false
            };
        });

        // Add external images from existing products/sliders that are not in the Bucket
        const localProds = typeof LOCAL_PRODUCTS !== 'undefined' ? LOCAL_PRODUCTS : [];
        const localSliders = typeof LOCAL_SLIDER_IMAGES !== 'undefined' ? LOCAL_SLIDER_IMAGES : [];
        
        let externalUrls = new Set();
        localProds.forEach(p => { if (p.image) externalUrls.add(p.image); });
        localSliders.forEach(s => { if (s.url) externalUrls.add(s.url); });

        const supabaseUrls = adminStorageImages.map(img => img.url);

        externalUrls.forEach(url => {
            if (!supabaseUrls.some(sUrl => sUrl === url || url.includes(sUrl))) {
                adminStorageImages.push({
                    name: url.split('/').pop().split('?')[0] || 'External_Image',
                    size: 0,
                    created_at: new Date(0).toISOString(), // set old date so they show up at the bottom
                    mimetype: 'external',
                    url: url,
                    isExternal: true
                });
            }
        });
        
        updateStorageStats();
        renderStorageGrid();
    } catch (err) {
        console.error('Error loading storage', err);
    }
}

function updateStorageStats() {
    let totalBytes = adminStorageImages.reduce((acc, file) => acc + file.size, 0);
    const countEl = document.getElementById('storage-total-count');
    const sizeEl = document.getElementById('storage-total-size');
    const percentEl = document.getElementById('storage-usage-percent');
    const barEl = document.getElementById('storage-usage-bar');

    if (countEl) countEl.textContent = adminStorageImages.length;
    if (sizeEl) sizeEl.textContent = (totalBytes / (1024 * 1024)).toFixed(2) + ' MB';
    
    // 1GB limit = 1024 * 1024 * 1024 bytes
    let limit = 1024 * 1024 * 1024;
    let percent = Math.min((totalBytes / limit) * 100, 100);
    if (percentEl) percentEl.textContent = percent.toFixed(2) + '%';
    if (barEl) barEl.style.width = percent + '%';
}

function renderStorageGrid() {
    const filterEl = document.getElementById('storage-filter-used');
    const sortEl = document.getElementById('storage-sort');
    if (!filterEl || !sortEl) return;
    
    const filter = filterEl.value;
    const sort = sortEl.value;
    
    let filtered = adminStorageImages.map(img => {
        // Find usage: We fallback to empty arrays if LOCAL_PRODUCTS is undefined
        const localProds = typeof LOCAL_PRODUCTS !== 'undefined' ? LOCAL_PRODUCTS : [];
        const localSliders = typeof LOCAL_SLIDER_IMAGES !== 'undefined' ? LOCAL_SLIDER_IMAGES : [];
        
        const usedInProducts = localProds.filter(p => p.image === img.url).map(p => p.name);
        const usedInSliders = localSliders.filter(s => s.url === img.url).map(s => 'Slider');
        const usage = [...usedInProducts, ...usedInSliders];
        return { ...img, usage };
    });
    
    if (filter === 'used') {
        filtered = filtered.filter(img => img.usage.length > 0);
    } else if (filter === 'unused') {
        filtered = filtered.filter(img => img.usage.length === 0);
    }
    
    if (sort === 'newest') {
        filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } else if (sort === 'oldest') {
        filtered.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    } else if (sort === 'largest') {
        filtered.sort((a, b) => b.size - a.size);
    } else if (sort === 'smallest') {
        filtered.sort((a, b) => a.size - b.size);
    }
    
    const gridEl = document.getElementById('admin-storage-grid');
    if (!gridEl) return;
    
    selectedStorageImages = [];
    document.getElementById('storage-delete-btn').classList.add('hidden');
    
    gridEl.innerHTML = filtered.map(img => `
        <div class="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden relative group transition-all hover:border-zinc-700">
            ${!img.isExternal ? `
            <div class="absolute top-2 left-2 z-10">
                <input type="checkbox" class="storage-checkbox w-5 h-5 rounded bg-zinc-800 border-zinc-700 text-blue-500 cursor-pointer" data-name="${img.name}">
            </div>
            ` : `<div class="absolute top-2 left-2 z-10 text-[10px] font-bold bg-blue-600 px-2 py-1 rounded text-white shadow-lg">External</div>`}
            ${img.usage.length === 0 ? '<div class="absolute top-2 right-2 z-10 text-[10px] font-bold bg-red-600 px-2 py-1 rounded text-white shadow-lg"><i data-lucide="alert-circle" class="w-3 h-3 inline"></i> Unused</div>' : ''}
            <div class="aspect-square w-full bg-zinc-800 relative">
                <img src="${img.url}" class="w-full h-full object-cover">
                <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button onclick="copyToClipboard('${img.url}')" class="p-2 bg-blue-600 rounded-lg text-white hover:bg-blue-500"><i data-lucide="copy" class="w-5 h-5"></i></button>
                    ${!img.isExternal ? `<button onclick="deleteSingleStorageImage('${img.name}')" class="p-2 bg-red-600 rounded-lg text-white hover:bg-red-500"><i data-lucide="trash-2" class="w-5 h-5"></i></button>` : ''}
                </div>
            </div>
            <div class="p-4 space-y-1">
                <p class="font-bold text-sm truncate" title="${img.name}">${img.name}</p>
                <div class="flex justify-between items-center text-xs text-zinc-500">
                    <span>${img.size > 0 ? (img.size / 1024).toFixed(1) + ' KB' : 'Unknown'}</span>
                    <span class="uppercase">${img.name.split('.').pop() || 'IMG'}</span>
                </div>
                ${img.usage.length > 0 ? `<div class="text-[10px] text-zinc-400 truncate mt-2">Used in: ${img.usage.join(', ')}</div>` : ''}
            </div>
        </div>
    `).join('');
    
    if (window.lucide) window.lucide.createIcons();
    
    document.querySelectorAll('.storage-checkbox').forEach(cb => {
        cb.addEventListener('change', (e) => {
            if (e.target.checked) {
                selectedStorageImages.push(e.target.dataset.name);
            } else {
                selectedStorageImages = selectedStorageImages.filter(n => n !== e.target.dataset.name);
            }
            if (selectedStorageImages.length > 0) {
                document.getElementById('storage-delete-btn').classList.remove('hidden');
                document.getElementById('storage-delete-btn').innerHTML = `<i data-lucide="trash-2" class="w-4 h-4 inline-block mr-2"></i>Delete Selected (${selectedStorageImages.length})`;
            } else {
                document.getElementById('storage-delete-btn').classList.add('hidden');
            }
            if(window.lucide) window.lucide.createIcons();
        });
    });
}

async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        alert('Copied to clipboard!');
    } catch(e) {
        prompt('Copy manually:', text);
    }
}

window.deleteSingleStorageImage = async function(name) {
    // Check usage
    const imgObj = adminStorageImages.find(i => i.name === name);
    if (!imgObj) return;
    const localProds = typeof LOCAL_PRODUCTS !== 'undefined' ? LOCAL_PRODUCTS : [];
    const localSliders = typeof LOCAL_SLIDER_IMAGES !== 'undefined' ? LOCAL_SLIDER_IMAGES : [];
    
    const usedInProducts = localProds.filter(p => p.image === imgObj.url).map(p => p.name);
    const usedInSliders = localSliders.filter(s => s.url === imgObj.url).map(s => 'Slider');
    const usage = [...usedInProducts, ...usedInSliders];
    
    if (usage.length > 0) {
        if (!confirm(`WARNING: This image is used by: ${usage.join(', ')}. Delete anyway?`)) {
            return;
        }
    } else {
        if (!confirm('Are you sure you want to delete this image?')) return;
    }
    
    try {
        const { error } = await window.supabase.storage.from('Images').remove([name]);
        if (error) throw error;
        if (typeof updateFuckingStatus !== 'undefined') updateFuckingStatus('LOCAL_UPDATE', 'SYNCED', `Deleted image: ${name} from storage`);
        await loadStorageImages();
    } catch(e) {
        console.error(e);
        alert('Failed to delete image.');
    }
};

window.selectAllUnusedStorage = function() {
    const filter = document.getElementById('storage-filter-used').value;
    
    let toSelect = adminStorageImages.filter(img => {
        if (img.isExternal) return false;
        const localProds = typeof LOCAL_PRODUCTS !== 'undefined' ? LOCAL_PRODUCTS : [];
        const localSliders = typeof LOCAL_SLIDER_IMAGES !== 'undefined' ? LOCAL_SLIDER_IMAGES : [];
        const usedInProducts = localProds.filter(p => p.image === img.url).length > 0;
        const usedInSliders = localSliders.filter(s => s.url === img.url).length > 0;
        return !usedInProducts && !usedInSliders;
    });
    
    selectedStorageImages = toSelect.map(i => i.name);
    
    document.querySelectorAll('.storage-checkbox').forEach(cb => {
        if (selectedStorageImages.includes(cb.dataset.name)) {
            cb.checked = true;
        } else {
            cb.checked = false;
        }
    });
    
    if (selectedStorageImages.length > 0) {
        document.getElementById('storage-delete-btn').classList.remove('hidden');
        document.getElementById('storage-delete-btn').innerHTML = `<i data-lucide="trash-2" class="w-4 h-4 inline-block mr-2"></i>Delete Selected (${selectedStorageImages.length})`;
    } else {
        document.getElementById('storage-delete-btn').classList.add('hidden');
    }
    if(window.lucide) window.lucide.createIcons();
};

window.deleteSelectedStorageImages = async function() {
    if (selectedStorageImages.length === 0) return;
    
    // Check usage for any
    let hasUsed = false;
    const localProds = typeof LOCAL_PRODUCTS !== 'undefined' ? LOCAL_PRODUCTS : [];
    const localSliders = typeof LOCAL_SLIDER_IMAGES !== 'undefined' ? LOCAL_SLIDER_IMAGES : [];
    
    selectedStorageImages.forEach(name => {
        const imgObj = adminStorageImages.find(i => i.name === name);
        if (imgObj) {
            const usedP = localProds.filter(p => p.image === imgObj.url).length > 0;
            const usedS = localSliders.filter(s => s.url === imgObj.url).length > 0;
            if (usedP || usedS) hasUsed = true;
        }
    });

    if (hasUsed) {
        if (!confirm(`WARNING: Some selected images are currently IN USE. Delete anyway?`)) {
            return;
        }
    } else {
        if (!confirm(`Delete ${selectedStorageImages.length} images?`)) return;
    }
    
    try {
        const { error } = await window.supabase.storage.from('Images').remove(selectedStorageImages);
        if (error) throw error;
        if (typeof updateFuckingStatus !== 'undefined') updateFuckingStatus('LOCAL_UPDATE', 'SYNCED', `Bulk deleted ${selectedStorageImages.length} images`);
        selectedStorageImages = [];
        await loadStorageImages();
    } catch(e) {
        console.error(e);
        alert('Failed to delete images.');
    }
};

// Upload Modal Logic
let storageUploadTarget = '';
window.openStorageUploadModal = function(target = '') {
    storageUploadTarget = target;
    document.getElementById('storage-upload-modal').classList.remove('hidden');
    document.getElementById('storage-upload-error').classList.add('hidden');
    document.getElementById('storage-duplicate-warning').classList.add('hidden');
    document.getElementById('storage-preview-container').classList.add('hidden');
    document.getElementById('storage-drop-zone').classList.remove('hidden');
    document.getElementById('storage-upload-progress').classList.add('hidden');
    document.getElementById('storage-upload-progress').children[0].style.width = '0%';
    document.getElementById('storage-file-input').value = '';
    currentUploadFile = null;
};
window.closeStorageUploadModal = function() {
    document.getElementById('storage-upload-modal').classList.add('hidden');
}

// Compress logic
async function compressImage(file, targetKB, convertToWebP) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                const mimeType = convertToWebP ? 'image/webp' : file.type;
                let quality = 0.9;
                
                function compressRecursively(q) {
                    canvas.toBlob((blob) => {
                        if (blob.size / 1024 > targetKB && q > 0.1) {
                            compressRecursively(q - 0.1);
                        } else {
                            const newExt = convertToWebP ? 'webp' : file.name.split('.').pop();
                            const newName = file.name.replace(/\.[^/.]+$/, "") + (convertToWebP?"_c.webp":"_c."+newExt);
                            resolve(new File([blob], newName, { type: mimeType }));
                        }
                    }, mimeType, q);
                }

                if ((file.size / 1024 > targetKB) || convertToWebP) {
                    compressRecursively(quality);
                } else {
                    resolve(file);
                }
            };
        };
    });
}

document.getElementById('storage-file-input').addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        handleFileSelect(e.target.files[0]);
    }
});

function handleFileSelect(file) {
    currentUploadFile = file;
    document.getElementById('storage-drop-zone').classList.add('hidden');
    
    // Check duplicate
    const exists = adminStorageImages.find(i => i.name === file.name);
    if (exists) {
        document.getElementById('storage-duplicate-warning').classList.remove('hidden');
        document.getElementById('storage-duplicate-warning').classList.add('flex');
        
        document.getElementById('storage-use-existing-btn').onclick = () => {
            // we should copy URL or something if it was initiated from product selector maybe.
            // But this is general upload. If they use existing, we just close the modal.
            closeStorageUploadModal();
        };
    } else {
        document.getElementById('storage-duplicate-warning').classList.add('hidden');
        document.getElementById('storage-duplicate-warning').classList.remove('flex');
    }
    
    const previewContainer = document.getElementById('storage-preview-container');
    previewContainer.classList.remove('hidden');
    document.getElementById('storage-preview-img').src = URL.createObjectURL(file);
    document.getElementById('storage-preview-name').textContent = file.name;
    document.getElementById('storage-preview-name').title = file.name;
    document.getElementById('storage-preview-size').textContent = 'Original: ' + (file.size/1024).toFixed(1) + ' KB';
    document.getElementById('storage-compression-stats').classList.add('hidden');
}

// target size slider update
const targetSlider = document.getElementById('storage-target-size');
const targetVal = document.getElementById('storage-target-val');
targetSlider.addEventListener('input', () => {
    targetVal.textContent = targetSlider.value + ' KB';
});

document.getElementById('storage-upload-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUploadFile) return;
    
    const compress = document.getElementById('storage-compress-toggle').checked;
    const webp = document.getElementById('storage-webp-toggle').checked;
    const targetKB = parseInt(document.getElementById('storage-target-size').value, 10);
    
    document.getElementById('storage-upload-progress').classList.remove('hidden');
    const pbar = document.getElementById('storage-upload-progress').children[0];
    const submitBtn = document.getElementById('storage-upload-btn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Processing...';
    if(window.lucide) window.lucide.createIcons();
    
    try {
        let fileToUpload = currentUploadFile;
        pbar.style.width = '20%';
        
        if (compress || webp) {
            fileToUpload = await compressImage(currentUploadFile, compress ? targetKB : 99999, webp);
            document.getElementById('storage-compression-stats').classList.remove('hidden');
            document.getElementById('storage-compression-stats').textContent = `Compressed: ${(fileToUpload.size/1024).toFixed(1)} KB`;
        }
        
        pbar.style.width = '50%';
        submitBtn.innerHTML = '<i data-lucide="upload" class="w-5 h-5"></i> Uploading...';
        if(window.lucide) window.lucide.createIcons();
        
        const { data, error } = await window.supabase.storage.from('Images').upload(fileToUpload.name, fileToUpload, {
            cacheControl: '3600',
            upsert: true
        });
        
        if (error) throw error;
        
        pbar.style.width = '100%';
        if (typeof updateFuckingStatus !== 'undefined') updateFuckingStatus('LOCAL_UPDATE', 'SYNCED', `Uploaded image ${fileToUpload.name}`);
        
        // Wait a sec then refresh
        setTimeout(async () => {
            closeStorageUploadModal();
            pbar.style.width = '0%';
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i data-lucide="upload" class="w-5 h-5"></i> Start Upload';
            if(window.lucide) window.lucide.createIcons();
            
            await loadStorageImages();

            if (storageUploadTarget) {
                const { data: { publicUrl } } = window.supabase.storage.from('Images').getPublicUrl(fileToUpload.name);
                selectStorageImage(publicUrl, storageUploadTarget);
                storageUploadTarget = '';
            }
            
            // if we were uploading during storage selector, maybe we reload selector grid
            if (document.getElementById('storage-selector-modal').classList.contains('hidden') === false) {
                renderStorageSelectorGrid();
            }
        }, 1000);
        
    } catch(err) {
        console.error(err);
        document.getElementById('storage-upload-error').classList.remove('hidden');
        document.getElementById('storage-upload-error').textContent = err.message || 'Upload failed.';
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i data-lucide="upload" class="w-5 h-5"></i> Start Upload';
        pbar.style.width = '0%';
        if(window.lucide) window.lucide.createIcons();
    }
});

// Image Selector Modal
let storageSelectorTarget = ''; // 'product' or 'slider'

window.openStorageSelector = async function(target) {
    storageSelectorTarget = target;
    document.getElementById('storage-selector-modal').classList.remove('hidden');
    document.getElementById('storage-selector-search').value = '';
    document.getElementById('storage-selector-search-mobile').value = '';
    
    document.getElementById('storage-selector-grid').innerHTML = '<div class="col-span-full py-20 text-center"><i data-lucide="loader-2" class="w-10 h-10 animate-spin mx-auto text-zinc-500"></i></div>';
    if(window.lucide) window.lucide.createIcons();

    // Always reload to get fresh data in case someone else uploaded
    await loadStorageImages();
    renderStorageSelectorGrid();
}

window.closeStorageSelector = function() {
    document.getElementById('storage-selector-modal').classList.add('hidden');
}

function renderStorageSelectorGrid(searchQuery = '') {
    const grid = document.getElementById('storage-selector-grid');
    const emptyState = document.getElementById('storage-selector-empty');
    if (!grid) return;
    
    let items = adminStorageImages;
    if (searchQuery) {
        items = items.filter(i => i.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    
    if (items.length === 0) {
        grid.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    // sort newest first
    items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    grid.innerHTML = items.map(img => `
        <div class="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden group cursor-pointer hover:border-blue-500 transition-colors" onclick="selectStorageImage('${img.url}')">
            <div class="aspect-square w-full bg-zinc-800 relative">
                <img src="${img.url}" class="w-full h-full object-cover">
                <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span class="bg-blue-600 text-white font-bold text-xs px-3 py-1 rounded-full">Select</span>
                </div>
            </div>
            <div class="p-3">
                <p class="font-bold text-xs truncate" title="${img.name}">${img.name}</p>
                <p class="text-[10px] text-zinc-500">${(img.size / 1024).toFixed(1)} KB</p>
            </div>
        </div>
    `).join('');
}

document.getElementById('storage-selector-search').addEventListener('input', (e) => {
    renderStorageSelectorGrid(e.target.value);
});
document.getElementById('storage-selector-search-mobile').addEventListener('input', (e) => {
    renderStorageSelectorGrid(e.target.value);
});

window.selectStorageImage = function(url, target = storageSelectorTarget) {
    if (target === 'product') {
        const input = document.getElementById('p-image');
        if (input) {
            input.value = url;
            // Trigger input event to update preview
            input.dispatchEvent(new Event('input', { bubbles: true }));
        }
    } else if (target === 'slider') {
        const input = document.getElementById('s-image');
        if (input) {
            input.value = url;
            // Trigger input event to update preview
            input.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }
    closeStorageSelector();
}

// Hook into showSection of external logic, deferring until page limits loaded
setTimeout(() => {
    if (window.showSection) {
        const origShowSection = window.showSection;
        window.showSection = function(sectionId) {
            origShowSection(sectionId);
            if (sectionId === 'storage') {
                loadStorageImages();
            }
        }
    }
}, 500);
