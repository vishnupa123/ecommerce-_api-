import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import categoryRoutes from '../src/routes/categoryRoutes.js';
import { notFound, errorHandler } from '../src/middleware/errorMiddleware.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use('/api/categories', categoryRoutes);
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

describe('Category API Integration Tests', () => {
    
    it('should fail to fetch all categories without admin authentication', async () => {
        const res = await request(app)
            .get('/api/categories/all');

        expect(res.statusCode).toEqual(401); // verifyAdmin ഉള്ളതുകൊണ്ട് ടോക്കൺ ഇല്ലാഞ്ഞാൽ 401 വരണം
    });

    it('should fail to create category without token at /add route', async () => {
        const res = await request(app)
            .post('/api/categories/add')
            .send({ name: 'Electronics' });

        expect(res.statusCode).toEqual(401);
    });

});