require('dotenv').config({ path: '.env.example' });
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  const email = 'admin@agrirent.com';
  const existing = await User.findOne({ email });
  if (existing) {
    console.log('Admin account already exists:', email);
    await mongoose.disconnect();
    return;
  }
  const password = await bcrypt.hash('admin123', 10);
  await User.create({ name: 'Admin', email, phone: '0000000000', password, role: 'admin' });
  console.log('Admin account created: admin@agrirent.com / admin123');
  await mongoose.disconnect();
}

seed().catch(e => { console.error(e); process.exit(1); });
