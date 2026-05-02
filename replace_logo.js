const fs = require('fs');
const path = require('path');

const svgLogo = `<svg viewBox="0 0 512 512" class="w-8 h-8 rounded-lg shadow-lg transition-transform group-hover:scale-105" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <radialGradient id="logoBg" cx="50%" cy="50%" r="70%">
                                <stop offset="0%" stop-color="#001489" />
                                <stop offset="100%" stop-color="#000214" />
                            </radialGradient>
                        </defs>
                        <rect width="512" height="512" fill="url(#logoBg)" />
                        <path d="M390 96 L256 96 A 160 160 0 0 0 256 416 L390 416 L390 316 L180 316 L180 286 L330 286 L330 226 L180 226 L180 196 L390 196 Z" fill="#ffffff" />
                    </svg>
                    <span class="text-xl font-black tracking-tighter text-white">EasySub</span>`;

const svgLogoNoGroupHover = `<svg viewBox="0 0 512 512" class="w-8 h-8 rounded-lg shadow-lg" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <radialGradient id="logoBg" cx="50%" cy="50%" r="70%">
                                <stop offset="0%" stop-color="#001489" />
                                <stop offset="100%" stop-color="#000214" />
                            </radialGradient>
                        </defs>
                        <rect width="512" height="512" fill="url(#logoBg)" />
                        <path d="M390 96 L256 96 A 160 160 0 0 0 256 416 L390 416 L390 316 L180 316 L180 286 L330 286 L330 226 L180 226 L180 196 L390 196 Z" fill="#ffffff" />
                    </svg>
                    <span class="text-xl font-black tracking-tighter text-white">EasySub</span>`;

const svgLogoAdmin = `<svg viewBox="0 0 512 512" class="w-8 h-8 rounded-lg shadow-lg" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <radialGradient id="logoBg" cx="50%" cy="50%" r="70%">
                            <stop offset="0%" stop-color="#001489" />
                            <stop offset="100%" stop-color="#000214" />
                        </radialGradient>
                    </defs>
                    <rect width="512" height="512" fill="url(#logoBg)" />
                    <path d="M390 96 L256 96 A 160 160 0 0 0 256 416 L390 416 L390 316 L180 316 L180 286 L330 286 L330 226 L180 226 L180 196 L390 196 Z" fill="#ffffff" />
                </svg>
                <span class="text-xl font-black tracking-tighter text-white">EasySub</span>`;

const svgLogoAdminSidebar = `<svg viewBox="0 0 512 512" class="w-6 h-6 rounded-md shadow-lg" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <radialGradient id="logoBg" cx="50%" cy="50%" r="70%">
                            <stop offset="0%" stop-color="#001489" />
                            <stop offset="100%" stop-color="#000214" />
                        </radialGradient>
                    </defs>
                    <rect width="512" height="512" fill="url(#logoBg)" />
                    <path d="M390 96 L256 96 A 160 160 0 0 0 256 416 L390 416 L390 316 L180 316 L180 286 L330 286 L330 226 L180 226 L180 196 L390 196 Z" fill="#ffffff" />
                </svg>
                <span class="text-xl font-black tracking-tighter text-white">EasySub</span>`;

const regex1 = /<div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center group-hover:rotate-12 transition-transform shadow-lg shadow-blue-600\/20">\s*<i data-lucide="zap" class="w-5 h-5 text-white fill-current"><\/i>\s*<\/div>\s*<span class="text-xl font-black tracking-tighter flex">\s*<span class="text-blue-600">Easy<\/span>\s*<span class="text-white">Sub<\/span>\s*<\/span>/g;

const regex2 = /<div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600\/20">\s*<i data-lucide="zap" class="w-5 h-5 text-white fill-current"><\/i>\s*<\/div>\s*<span class="flex">\s*<span class="text-blue-600">Easy<\/span>\s*<span class="text-white">Sub<\/span>\s*<\/span>/g;

const regex3 = /<div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600\/20">\s*<i data-lucide="zap" class="w-5 h-5 text-white fill-current"><\/i>\s*<\/div>\s*<span class="text-xl font-black tracking-tighter flex">\s*<span class="text-blue-600">Easy<\/span>\s*<span class="text-white">Sub<\/span>\s*<\/span>/g;

const regexAdmin1 = /<div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600\/20">\s*<i data-lucide="zap" class="w-5 h-5 text-white fill-current"><\/i>\s*<\/div>\s*<span class="flex">\s*<span class="text-blue-600">Easy<\/span>\s*<span class="text-white">Sub<\/span>\s*<\/span>/g;

const regexAdmin2 = /<div class="w-6 h-6 bg-blue-600 rounded-md flex items-center justify-center shadow-lg shadow-blue-600\/20">\s*<i data-lucide="zap" class="w-4 h-4 text-white fill-current"><\/i>\s*<\/div>\s*<span class="flex">\s*<span class="text-blue-600">Easy<\/span>\s*<span class="text-white">Sub<\/span>\s*<\/span>/g;

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    if (filePath.includes('admin_nesar')) {
        content = content.replace(regexAdmin1, svgLogoAdmin);
        content = content.replace(regexAdmin2, svgLogoAdminSidebar);
    } else {
        content = content.replace(regex1, svgLogo);
        content = content.replace(regex2, svgLogoNoGroupHover);
        content = content.replace(regex3, svgLogoNoGroupHover);
    }
    
    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${filePath}`);
    }
}

const files = [
    'index.html',
    'checkout.html',
    'product.html',
    'about.html',
    'privacy.html',
    'returns.html',
    'terms.html',
    'shipping.html',
    'assets/admin_nesar/index.html'
];

files.forEach(f => {
    if (fs.existsSync(f)) {
        processFile(f);
    }
});
