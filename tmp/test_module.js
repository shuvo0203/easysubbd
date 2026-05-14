const fs = require('fs');
fs.writeFileSync('/tmp/test_global.js', 'console.log(cart);');
var cart = [1,2,3];
global.cart = cart; // nodejs global
import('/tmp/test_global.js').then(() => console.log("done"));
