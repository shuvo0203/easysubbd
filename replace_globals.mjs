const fs = require('fs');
let code = fs.readFileSync('js/script.js', 'utf8');

code = code.replace(/^const DEFAULT_CATEGORIES = \[/m, 'var DEFAULT_CATEGORIES = [');
code = code.replace(/^let PRODUCTS = JSON\.parse/m, 'var PRODUCTS = JSON.parse');
code = code.replace(/^  CATEGORIES =/m, '  var CATEGORIES ='); // Wait, let PRODUCTS=..., CATEGORIES=...
// Let's accurately replace the `let cart =` to `var cart =`
code = code.replace(/^let cart = JSON\.parse/m, 'var cart = JSON.parse');
code = code.replace(/^const FAQS = \[/m, 'var FAQS = [');

fs.writeFileSync('js/script.js', code);
console.log('Replaced const/let with var');
