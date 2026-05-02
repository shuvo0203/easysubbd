const fs = require('fs');
const path = require('path');

const svgEndRegex = /(<path d="M390 96 L256 96 A 160 160 0 0 0 256 416 L390 416 L390 316 L196 316 L196 286 L330 286 L330 226 L196 226 L196 196 L390 196 Z" fill="#ffffff" \/>\s*<\/svg>)/g;

const replacement = `$1\n<span class="text-xl font-black tracking-tighter flex items-center gap-1"><span class="text-blue-600">Easy</span><span class="text-white">Sub</span></span>`;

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
        let content = fs.readFileSync(f, 'utf8');
        let original = content;
        content = content.replace(svgEndRegex, replacement);
        if (content !== original) {
            fs.writeFileSync(f, content, 'utf8');
            console.log(`Updated ${f}`);
        }
    }
});
