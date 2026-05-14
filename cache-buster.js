const fs = require('fs');
const path = require('path');

// Use current timestamp for this build
const timestamp = Date.now();

// List of files to check in root directory
const files = fs.readdirSync('.').filter(file => file.endsWith('.html'));

console.log(`Starting cache busting with version: ${timestamp}`);

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let originalContent = content;

    // Replace JS references: src="/js/filename.js" or src="js/filename.js"
    // Handles optional existing version string (?v=...)
    content = content.replace(/(src=["'](?:\/)?js\/.*?\.)js(?:\?v=.*?)?(["'])/g, `$1js?v=${timestamp}$2`);

    // Replace CSS references: href="/css/filename.css" or href="css/filename.css"
    content = content.replace(/(href=["'](?:\/)?css\/.*?\.)css(?:\?v=.*?)?(["'])/g, `$1css?v=${timestamp}$2`);

    if (content !== originalContent) {
        fs.writeFileSync(file, content);
        console.log(`✅ Updated ${file}`);
    } else {
        console.log(`ℹ️ No changes in ${file}`);
    }
});

console.log('Cache busting complete.');
