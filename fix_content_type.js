const fs = require('fs');

let server = fs.readFileSync('server.js', 'utf8');
server = server.replace(
  "app.use(express.json());",
  "app.use(express.json());\napp.use(express.text({ type: 'text/plain' }));\napp.use((req, res, next) => { if (typeof req.body === 'string') { try { req.body = JSON.parse(req.body); } catch(e) {} } next(); });"
);
fs.writeFileSync('server.js', server);

let script = fs.readFileSync('js/script.js', 'utf8');
script = script.replace(
  "headers: { 'Content-Type': 'application/json' },\n            body: JSON.stringify(newOrder)",
  "headers: { 'Content-Type': 'text/plain' },\n            body: JSON.stringify(newOrder)"
);
fs.writeFileSync('js/script.js', script);
