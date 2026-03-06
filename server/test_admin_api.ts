import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
    try {
        // 1. Login
        const loginRes = await axios.post('http://localhost:5001/api/v1/auth/login', {
            email: 'admin@roguethread.com',
            password: 'Admin123!'
        });
        const token = loginRes.data.data.token;

        // 2. Fetch reviews
        const reviewsRes = await axios.get('http://localhost:5001/api/v1/reviews/admin/all?page=1&limit=20', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log(JSON.stringify(reviewsRes.data, null, 2));
    } catch (err: any) {
        console.error(err.response?.data || err.message);
    }
}
run();
