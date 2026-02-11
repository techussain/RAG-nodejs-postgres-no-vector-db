require('dotenv').config();
const sequelize = require('../config/database');
const seedDatabase = require('../seeders/seed');

const resetDatabase = async () => {
  try {
    console.log('Resetting database...');
    
    // Drop all tables
    await sequelize.drop();
    console.log('✓ All tables dropped');
    
    // Recreate tables
    await sequelize.sync({ force: true });
    console.log('✓ Tables recreated');
    
    // Seed data
    await seedDatabase();
    
    console.log('✓ Database reset completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error resetting database:', error);
    process.exit(1);
  }
};

resetDatabase();
