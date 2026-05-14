import fs from 'fs';
const code = fs.readFileSync('js/test2.js', 'utf8');
const lines = code.split('\n');
const line = lines[10];
console.log("Error around: " + line.substring(2240, 2280));
