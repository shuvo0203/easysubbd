const fs = require('fs');

let script = fs.readFileSync('js/script.js', 'utf8');
script = script.replace(/headers: \{ 'Content-Type': 'application\/json' \}/g, "headers: { 'Content-Type': 'text/plain' }");
fs.writeFileSync('js/script.js', script);

let admin = fs.readFileSync('js/admin.js', 'utf8');
admin = admin.replace(/headers: \{ 'Content-Type': 'application\/json' \}/g, "headers: { 'Content-Type': 'text/plain' }");
fs.writeFileSync('js/admin.js', admin);
