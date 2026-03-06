import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '.env') });

const token = jwt.sign({ id: '65f026aeb8ea14238cf78123', role: 'admin', level: 'super_admin' }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });

async function testHistory() {
    try {
        const res = await fetch('http://localhost:5001/api/v1/inventory/696a2829502626141289526e/history', {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log("STATUS:", res.status);
        console.log("BODY:", await res.text());
    } catch (err) {
        console.error(err);
    }
}
testHistory();
