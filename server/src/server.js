import dotenv from 'dotenv';
dotenv.config(); // Must be called at the very top

import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/db.js';
import seedAdmin from './seeders/adminSeeder.js'; // Import the admin seeder

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';        
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

import { apiLimiter, authLimiter } from './middleware/rateLimiter.js';

// Import Error Middleware
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();

// Middleware Setup
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000', 
    credentials: true 
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true })); 
app.use(cookieParser()); 

const PORT = process.env.PORT || 5000;

// Apply rate limiter to all API routes
app.use('/api/', apiLimiter);

// Routes mounting
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);       
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);

app.get('/', (req, res) => {
    res.status(200).json({ message: 'Server is running' });
});

// Error Handling Middlewares (Must be placed AFTER routes)
app.use(notFound);
app.use(errorHandler);

// Start server, connect DB, and run seeder
const startServer = async () => {
    try {
        await connectDB(); // 1. Connect to database
        await seedAdmin(); // 2. Run admin seeder after DB connection

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error.message);
    }
};

startServer();