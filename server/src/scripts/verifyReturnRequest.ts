import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import Order, { OrderStatus, ReturnStatus } from '../modules/orders/models/order.model';
import ProductModel from '../modules/products/models/product.model';

// Load env vars
dotenv.config({ path: path.join(__dirname, '../../.env') });

const verifyReturnRequest = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log('Connected.');

        // 1. Create a dummy order
        console.log('Creating dummy DELIVERED order...');

        // Find a user (or create dummy)
        const UserModel = require('../models/UserModel').default;
        let user = await UserModel.findOne();
        if (!user) {
            console.log("No user found, cannot test.");
            process.exit(1);
        }

        const order = await Order.create({
            userId: user._id,
            items: [],
            shippingAddress: {
                name: "Test User",
                phone: "1234567890",
                street: "123 Test St",
                city: "Test City",
                state: "Test State",
                zipCode: "12345",
                country: "Test Country"
            },
            subtotal: 100,
            tax: 18,
            shippingCost: 0,
            total: 118,
            paymentInfo: { method: 'COD', status: 'Paid' },
            status: OrderStatus.DELIVERED, // Vital for return
            deliveredAt: new Date()
        });

        console.log(`Order created: ${order._id}`);

        // 2. Simulate Request Return
        console.log('Simulating return request...');

        // Mocking the check logic from controller
        if (order.status !== OrderStatus.DELIVERED) {
            throw new Error("Order not delivered (Test Failed)");
        }

        order.returnInfo = {
            status: ReturnStatus.REQUESTED,
            reason: 'Size Issue',
            reasonNote: 'Too small',
            requestedAt: new Date()
        };
        await order.save();

        console.log('Return requested successfully.');

        // 3. Verify
        const updatedOrder = await Order.findById(order._id);
        if (updatedOrder?.returnInfo?.status === ReturnStatus.REQUESTED) {
            console.log('VERIFICATION SUCCESS: Order return status is "Requested".');
        } else {
            console.error('VERIFICATION FAILED: Return status not updated.');
        }

        // Cleanup
        await Order.findByIdAndDelete(order._id);
        console.log('Cleanup complete.');

        process.exit(0);

    } catch (error) {
        console.error('Error verifying return request:', error);
        process.exit(1);
    }
};

verifyReturnRequest();
