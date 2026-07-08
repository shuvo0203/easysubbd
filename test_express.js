const express = require('express');
const app = express();
app.use(express.json());
app.use(express.text({ type: 'text/plain' }));
app.use((req, res, next) => {
  console.log("Before:", typeof req.body, req.body);
  if (typeof req.body === 'string') {
    try { req.body = JSON.parse(req.body); } catch(e) {}
  }
  console.log("After:", typeof req.body, req.body);
  next();
});
app.post('/', (req, res) => res.json({ body: req.body }));
app.listen(3001, () => {
  console.log("Ready");
});
