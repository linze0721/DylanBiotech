require('dotenv').config();
const mongoose = require('mongoose');

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dylan-biotech');
  const db = mongoose.connection.db;
  const coupons = await db.collection('coupons').find({}).toArray();
  console.log('Total coupons:', coupons.length);
  console.log(JSON.stringify(coupons, null, 2));
  process.exit(0);
}
run().catch(console.error);
