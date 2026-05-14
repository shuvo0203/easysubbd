const fs = require('fs');
console.log(fs.statSync('js/script_split.js').size / 1024 + 'KB');
console.log(fs.statSync('js/script.js').size / 1024 + 'KB');
