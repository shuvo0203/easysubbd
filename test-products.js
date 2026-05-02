(async () => {
  const res = await fetch('http://localhost:3000/api/products');
  const text = await res.text();
  console.log(res.status, text.substring(0, 500));
})();
