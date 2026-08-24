import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import productRoutes from '../src/routes/productRoutes.js';
import { notFound, errorHandler } from '../src/middleware/errorMiddleware.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use('/api/products', productRoutes);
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

describe('Product API Integration Tests', () => {
    
    it('should get all products successfully (Public Route)', async () => {
        const res = await request(app)
            .get('/api/products/all');

        expect(res.statusCode).toEqual(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.products)).toBe(true);
    });

    it('should fail to create a product without admin authentication', async () => {
        const res = await request(app)
            .post('/api/products/add')
            .send({
                name: 'Test Product',
                price: 100,
                stock: 10
            });

        expect(res.statusCode).toEqual(401); // Unauthorized
    });

});