const bcrypt = require('bcrypt');

async function test() {
  const password = 'password123';
  
  const isValid = await bcrypt.compare(password, '$2b$10$hvItA7Ell8K0V2/wuEIQ7.P4zaosFPim8O26wLEgo4lIfADujYBpa');
  console.log('password123 valid?', isValid);

  const hash = await bcrypt.hash(password, 10);
  console.log('New hash:', hash);

  const isValid2 = await bcrypt.compare(password, hash);
  console.log('New hash valid?', isValid2);
}

test();
