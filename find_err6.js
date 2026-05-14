const fs = require('fs');

function checkBraces(code) {
  let depth = 0;
  let inString = false;
  let stringChar = '';
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;
  
  for (let i = 0; i < code.length; i++) {
    const char = code[i];
    const nextChar = code[i+1];
    
    if (inLineComment) {
      if (char === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (char === '*' && nextChar === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (inString) {
      if (char === '\\') i++;
      else if (char === stringChar) inString = false;
      continue;
    }
    if (inTemplate) {
      if (char === '\\') i++;
      else if (char === '`') inTemplate = false;
      else if (char === '$' && nextChar === '{') {
        // nested template expr => we can just treat it as finding {
      }
      // wait, template logic is a bit more complex, but let's assume it's balanced mostly.
      // we'll just skip `\`` logic until we see it
      continue;
    }
    
    if (char === '/' && nextChar === '/') { inLineComment = true; i++; continue; }
    if (char === '/' && nextChar === '*') { inBlockComment = true; i++; continue; }
    if (char === "'" || char === '"') { inString = true; stringChar = char; continue; }
    if (char === '`') { inTemplate = true; continue; }
    
    if (char === '{') depth++;
    if (char === '}') depth--;
  }
  return depth;
}

const code = fs.readFileSync('js/script.js', 'utf8');
console.log("Unmatched braces depth:", checkBraces(code));
