require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');

const seedAdmin = async () => {
    await connectDB();

    try {
        // Kiểm tra admin đã tồn tại chưa
        const existingAdmin = await User.findOne({ role: 'admin' });
        if (existingAdmin) {
            console.log('Admin account already exists:');
            console.log(`  Username: ${existingAdmin.username}`);
            console.log(`  Email: ${existingAdmin.email}`);
            console.log(`  Role: ${existingAdmin.role}`);
        } else {
            // Tạo tài khoản admin mới
            const admin = await User.create({
                username: 'admin',
                email: 'admin@blog.com',
                password: 'admin123',
                role: 'admin'
            });
            console.log('Admin account created successfully!');
            console.log(`  Username: ${admin.username}`);
            console.log(`  Email: ${admin.email}`);
            console.log(`  Password: admin123`);
            console.log(`  Role: ${admin.role}`);
        }
    } catch (error) {
        console.error('Error seeding admin:', error.message);
    }

    await mongoose.connection.close();
    process.exit(0);
};

seedAdmin();
