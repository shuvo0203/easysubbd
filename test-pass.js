const bcrypt = require('bcryptjs');

async function test() {
  const pw = 'testpass';
  const hashed = await bcrypt.hash(pw, 10);
  const match = await bcrypt.compare(pw, hashed);
  console.log('Match?', match);
}
test();
