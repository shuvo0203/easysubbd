const fs = require('fs');
const code = fs.readFileSync('js/test2.js', 'utf8');
const lines = code.split('\n');
const line = lines[10]; // 0-based, so line 11 is index 10
console.log("Substring around error:");
console.log(line.substring(2240, 2280));
