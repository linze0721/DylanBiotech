import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { ReviewRepository } from './src/modules/reviews/review.repository';
dotenv.config();

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dylan-biotech').then(async () => {
    const repo = new ReviewRepository();
    const result = await repo.findAllWithFilters({}, 1, 10);
    console.log(JSON.stringify(result, null, 2));
    process.exit(0);
});
