
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.join(__dirname, '../.env') });

const dropIndex = async () => {
    try {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            throw new Error('MONGO_URI is not defined in .env');
        }

        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const collection = mongoose.connection.collection('categories');

        // Check if index exists
        const indexes = await collection.indexes();
        const nameIndex = indexes.find(idx => idx.key && idx.key.name === 1);

        if (nameIndex) {
            console.log('Found unique index on name. Dropping it...');
            await collection.dropIndex('name_1');
            console.log('Successfully dropped name_1 index.');
        } else {
            console.log('name_1 index not found. It might have already been dropped.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error dropping index:', error);
        process.exit(1);
    }
};

dropIndex();
