import bcrypt from 'bcryptjs';
import User from '../models/userModel.js';

// Function to seed the default admin user into the database
const seedAdmin = async () => {
    try {
        // Check if an admin already exists in the database
        const existingAdmin = await User.findOne({ role: 'admin' });
        
        if (existingAdmin) {
            console.log("Admin user already exists. Skipping seeding.");
            return;
        }

        // Hash the admin password securely
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('Admin@123', salt);

        // Create the default admin user
        const adminUser = new User({
            name: 'System Admin',
            email: 'admin@ecommerce.com',
            password: hashedPassword,
            role: 'admin'
        });

        await adminUser.save();
        console.log("Default Admin user created successfully!");
    } catch (error) {
        console.error("Error seeding admin user:", error.message);
    }
};

export default seedAdmin;