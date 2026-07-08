import 'dotenv/config';
import { connectDatabase } from '../db';
import { UserRepository } from '../repositories/users';

async function initAdmin() {
  try {
    await connectDatabase();
    console.log('Connected to database');

    const userRepo = new UserRepository();

    // Check if admin already exists
    const existingAdmin = await userRepo.findByEmail('admin@campus.edu');
    if (existingAdmin) {
      console.log('Admin user already exists');
      console.log('Email: admin@campus.edu');
      process.exit(0);
    }

    // Create admin user
    const admin = await userRepo.create({
      name: 'System Administrator',
      email: 'admin@campus.edu',
      password: 'Admin123!',
      role: 'admin',
    });

    console.log('Admin user created successfully!');
    console.log('Email: admin@campus.edu');
    console.log('Password: Admin123!');
    console.log('⚠️  Please change this password after first login!');

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
}

initAdmin();
