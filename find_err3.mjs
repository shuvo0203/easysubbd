import fs from 'fs';
import acorn from 'acorn';

try {
  const code = fs.readFileSync('js/script.js', 'utf8');
  acorn.parse(code, {ecmaVersion: 2020});
} catch(err) {
  console.log("Error type:", err.name);
  console.log("Error msg:", err.message);
  console.log("Error pos:", err.pos);
  const code = fs.readFileSync('js/script.js', 'utf8');
  console.log("Context:", code.substring(err.pos - 50, err.pos + 50));
}
