import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import generateTokenAndSetCookie from '../utils/generateToken.js';

// Controller for User/Admin Login
export const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user || !(await bcrypt.compare(password, user.password))) {
            res.status(400);
            throw new Error('Invalid email or password');
        }

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

        res.status(200).json({
            success: true,
            message: 'Logged in successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        next(error); // Passes error to the centralized error handler
    }
};

// Controller for User Registration (Sign up) with OTP and Re-Password
export const registerUser = async (req, res, next) => {
    try {
        const { name, email, password, repassword, otp } = req.body;

        // Check if all required fields are provided
        if (!name || !email || !password || !repassword || !otp) {
            res.status(400);
            throw new Error('All fields are required');
        }

        // Check if password and repassword match
        if (password !== repassword) {
            res.status(400);
            throw new Error('Passwords do not match');
        }

        // Validate dummy OTP (fixed as '1234')
        if (otp !== '1234') {
            res.status(400);
            throw new Error('Invalid OTP. Use 1234 for testing.');
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            res.status(400);
            throw new Error('User already exists with this email');
        }

        // Hash the password securely
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user (default role will be 'customer')
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: 'customer'
        });

        await newUser.save();

        // Generate JWT token and set HTTP-only cookie
        generateTokenAndSetCookie(newUser._id, res);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
            },
        });
    } catch (error) {
        next(error); // Passes error to the centralized error handler
    }
};