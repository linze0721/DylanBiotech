import 'dotenv/config';
import mongoose from 'mongoose';
import InventoryLogModel from './src/modules/inventory/models/inventory-log.model';

async function checkLogs() {
    await mongoose.connect(process.env.MONGO_URI || '');
    console.log('Connected to DB');

    const logs = await InventoryLogModel.find().sort({ createdAt: -1 }).limit(10).lean();
    console.log("Latest 10 logs:", JSON.stringify(logs, null, 2));

    process.exit(0);
}

checkLogs();
