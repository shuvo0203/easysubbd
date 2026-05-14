import fs from 'fs';
const code = fs.readFileSync('js/script.js', 'utf8');
const lines = code.split('\n');
const line265 = lines[264];
console.log("Char at 546:", line265.charAt(546));
console.log("Context around 546:", line265.substring(536, 556));
