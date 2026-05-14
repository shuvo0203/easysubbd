const fs = require('fs');

const lines = fs.readFileSync('js/script_beautified.js', 'utf8').split('\n');
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.match(/^ *function /) || line.match(/^ *window\.[a-zA-Z.]+ = function/)) {
    const indent = line.match(/^ */)[0].length;
    console.log(`Line ${i+1} indent ${indent}: ${line.trim()}`);
  }
}
