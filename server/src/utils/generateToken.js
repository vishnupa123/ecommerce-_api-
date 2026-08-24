import jwt from 'jsonwebtoken';

// Function to generate JWT token and set it in an HTTP-only cookie
const generateTokenAndSetCookie = (userId, res) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: '7d', // Token expires in 7 days
    });

    // Set the token inside an HTTP-only cookie
    res.cookie('jwt', token, {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
        httpOnly: true, // Prevents XSS attacks (Cross-Site Scripting)
        sameSite: 'strict', // Prevents CSRF attacks
        secure: process.env.NODE_ENV !== 'development', // Uses HTTPS in production
    });

    return token;
};

export default generateTokenAndSetCookie;