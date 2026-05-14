import fs from 'fs';
const code = fs.readFileSync('js/script.js', 'utf8');
const lines = code.split('\n');
const line = lines[264];
console.log("Error around: " + line.substring(500, 600));
