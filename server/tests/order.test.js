import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import orderRoutes from '../src/routes/orderRoutes.js';
import { notFound, errorHandler } from '../src/middleware/errorMiddleware.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use('/api/orders', orderRoutes);
app.use(notFound);
app.use(errorHandler);

beforeAll(async () => {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce-test';
    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(mongoUri);
    }
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe('Order API Integration Tests', () => {
    
    it('should not allow creating an order without authentication token', async () => {
        const res = await request(app)
            .post('/api/orders/')
            .send({
                orderItems: [],
                shippingAddress: {}
            });

        //
        expect(res.statusCode).toEqual(401);
    });

});