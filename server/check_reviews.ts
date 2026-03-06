import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dylan-biotech').then(async () => {
  const reviews = await mongoose.connection.collection('reviews').find({}).sort({ createdAt: -1 }).limit(5).toArray();
  for (const r of reviews) {
    console.log('review:', r._id, 'user type:', typeof r.user, r.user instanceof mongoose.Types.ObjectId ? 'ObjectId' : 'not ObjectId');
    console.log('user value:', r.user);
  }
  process.exit(0);
}).catch(console.error);
