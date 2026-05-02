const fs = require('fs');
const path = require('path');

const oldPath = 'd="M390 96 L256 96 A 160 160 0 0 0 256 416 L390 416 L390 316 L180 316 L180 286 L330 286 L330 226 L180 226 L180 196 L390 196 Z"';
const newPath = 'd="M390 96 L256 96 A 160 160 0 0 0 256 416 L390 416 L390 316 L196 316 L196 286 L330 286 L330 226 L196 226 L196 196 L390 196 Z"';

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    content = content.replace(new RegExp(oldPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newPath);
    
    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated path in ${filePath}`);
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
