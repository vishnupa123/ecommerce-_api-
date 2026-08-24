import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import userRoutes from '../src/routes/userRoutes.js';
import { notFound, errorHandler } from '../src/middleware/errorMiddleware.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);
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

describe('User API Integration Tests', () => {
    
    it('should deny profile access without authentication token', async () => {
        const res = await request(app)
            .get('/api/users/profile'); // 

        expect(res.statusCode).toEqual(401);
    });

    it('should deny admin user list access without proper role or token', async () => {
        const res = await request(app)
            .get('/api/users'); // 

        expect(res.statusCode).toEqual(401);
    });

});