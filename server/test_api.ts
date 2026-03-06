import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
    try {
        const loginRes = await axios.post('http://localhost:5001/api/v1/auth/login', {
            email: 'userasheesh007@gmail.com', // wait, is this an admin? Let's check DB for an admin user
            password: 'password123'
        });
        console.log(loginRes.data);
    } catch (err: any) {
        console.error(err.response?.data || err.message);
    }
}
run();
