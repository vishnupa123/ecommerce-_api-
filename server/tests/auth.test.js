import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import authRoutes from '../src/routes/authRoutes.js';
import { notFound, errorHandler } from '../src/middleware/errorMiddleware.js';

dotenv.config();

// 
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use(notFound);
app.use(errorHandler);

beforeAll(async () => {
    // 
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce-test';
    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(mongoUri);
    }
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe('Auth API Integration Tests', () => {
    
    it('should fail registration if required fields are missing', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: '',
                email: '',
                password: ''
            });

        expect(res.statusCode).toEqual(400);
        expect(res.body.success).toBe(false);
    });

    it('should fail login with incorrect credentials', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'wronguser@example.com',
                password: 'wrongpassword'
            });

        expect(res.statusCode).toEqual(400);
        expect(res.body.success).toBe(false);
    });

});