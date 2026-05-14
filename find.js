const fs = require('fs');
const lines = fs.readFileSync('js/script_beautified.js', 'utf8').split('\n');
console.log(lines[1375]);
console.log(lines[1376]);
