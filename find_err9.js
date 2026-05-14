const fs = require('fs');

const lines = fs.readFileSync('js/script_beautified.js', 'utf8').split('\n');
for (let i = 530; i < 620; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
