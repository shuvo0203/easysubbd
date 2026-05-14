const fs = require('fs');

const code = fs.readFileSync('js/script_beautified.js', 'utf8');
const lines = code.split('\n');

let depth = 0;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.includes('//')) continue;
  
  // A crude way, assuming js-beautify puts braces reasonably
  for (let j = 0; j < line.length; j++) {
    if (line[j] === '{') depth++;
    if (line[j] === '}') depth--;
  }
  
  // Print functions at depth > 0 that might be leaking
  if (line.match(/^function /) || line.match(/^[a-zA-Z.]+ = function/)) {
     if (depth !== 0) {
       // but wait, if it's on the same line...
     }
  }
}

// better: print the depth at the end of every function
let functionStartLine = -1;
let lastDepth = 0;
for (let i = 0; i < Math.min(lines.length, 10000); i++) {
  const line = lines[i];
  const oldDepth = depth;
  for (let j = 0; j < line.length; j++) {
    if (line[j] === '{') depth++;
    if (line[j] === '}') depth--;
  }
  if (line.match(/^function /) || line.match(/^[a-zA-Z.]+ = (async )?function/) || line.match(/^window\.[a-zA-Z.]+ = (async )?function/)) {
    console.log(`Func at line ${i+1}, depth before: ${depth}`);
  }
}
