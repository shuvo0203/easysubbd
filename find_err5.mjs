import fs from 'fs';
const code = fs.readFileSync('js/script.js', 'utf8');
const lines = code.split('\n');
const line242 = lines[241];
const idx = line242.indexOf('function renderProducts');
console.log("Index is", idx);
console.log(line242.substring(idx - 10, idx + 30));
