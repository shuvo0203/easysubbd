const fs = require('fs');

let code = fs.readFileSync('js/script.js', 'utf8');

// Replace openCart
code = code.replace(/function openCart\(\)\{[\s\S]*?\}\}function closeCart/, `
window.openCart = async function() {
    await import('./cart.js');
    window.openCart();
};
function closeCart`);

// Actually, `script.js` was already beautified, let's just strip everything out from the main `script.js` and rebuild `core.js`.
// No, I will just write a regex that matches the functions and replaces them with stubs.
// It might be risky.

