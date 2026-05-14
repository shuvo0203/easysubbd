import fs from 'fs';
import * as acorn from 'acorn';

const funcsToReplace = {
  cart: ['openCart', 'closeCart', 'saveCart', 'addToCart', 'changeCartItemVariant', 'removeFromCart', 'updateQuantity'],
  checkout: ['showCheckout', 'renderCheckoutSummary', 'handleCheckout', 'renderCheckoutPage'],
  account: ['openLogin', 'closeLogin', 'toggleAuthMode', 'handleAuth', 'logout', 'openAccount', 'renderAccountOrders', 'closeAccount', 'handleAccountEdit']
};

let code = fs.readFileSync('js/script.js', 'utf8');
const ast = acorn.parse(code, { ecmaVersion: 2020 });

// Find the ranges to replace
let replaceRanges = [];

for (const node of ast.body) {
  if (node.type === 'FunctionDeclaration') {
    const name = node.id.name;
    for (const [module, fns] of Object.entries(funcsToReplace)) {
      if (fns.includes(name)) {
        replaceRanges.push({ start: node.start, end: node.end, name, module });
      }
    }
  } else if (node.type === 'ExpressionStatement' && node.expression.type === 'AssignmentExpression') {
    const left = node.expression.left;
    if (left.type === 'MemberExpression' && left.object.name === 'window') {
      const name = left.property.name;
      for (const [module, fns] of Object.entries(funcsToReplace)) {
        if (fns.includes(name)) {
          replaceRanges.push({ start: node.start, end: node.end, name, module });
        }
      }
    }
  }
}

// Sort in reverse order so we can replace safely
replaceRanges.sort((a, b) => b.start - a.start);

let result = code;
for (const range of replaceRanges) {
  const stub = `
window.${range.name} = async function(...args) {
    await import('./${range.module}.js');
    return window.${range.name}(...args);
};
`;
  result = result.substring(0, range.start) + stub + result.substring(range.end);
}

// Then I will run terser on the result!
fs.writeFileSync('js/script_split.js', result);
console.log('Code split properly!');

