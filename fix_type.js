const fs = require('fs');

let server = fs.readFileSync('server.js', 'utf8');
server = server.replace(
  "app.use(express.text({ type: 'text/plain' }));",
  "app.use(express.text({ type: '*/*' }));"
);
fs.writeFileSync('server.js', server);
