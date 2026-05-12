const fs = require('fs');
const html = fs.readFileSync('./admin_nesar/index.html', 'utf8');
let divCount = 0;
let lineNum = 1;
for (let i = 0; i < html.length; i++) {
    if (html[i] === '\n') lineNum++;
    if (html.substr(i, 4) === '<div') divCount++;
    if (html.substr(i, 5) === '</div') divCount--;
}
console.log('Unclosed divs:', divCount);
