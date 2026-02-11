'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    // First, get all users to assign products to them
    const users = await queryInterface.sequelize.query(
      'SELECT id FROM users;',
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (users.length === 0) {
      console.log('No users found. Please seed users first.');
      return;
    }

    const products = [
      // John's products
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Gaming Laptop',
        price: 1299.99,
        stock: 15,
        userId: users[0].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Wireless Mouse',
        price: 49.99,
        stock: 50,
        userId: users[0].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Mechanical Keyboard',
        price: 149.99,
        stock: 25,
        userId: users[0].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // Jane's products
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Smartphone',
        price: 699.99,
        stock: 30,
        userId: users[1].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Wireless Earbuds',
        price: 129.99,
        stock: 75,
        userId: users[1].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // Bob's products
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Tablet',
        price: 399.99,
        stock: 20,
        userId: users[2].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Smart Watch',
        price: 299.99,
        stock: 40,
        userId: users[2].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Bluetooth Speaker',
        price: 79.99,
        stock: 60,
        userId: users[2].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // Alice's products
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Monitor',
        price: 349.99,
        stock: 12,
        userId: users[3].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Webcam',
        price: 89.99,
        stock: 35,
        userId: users[3].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // Charlie's products
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'External Hard Drive',
        price: 119.99,
        stock: 45,
        userId: users[4].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'USB Flash Drive',
        price: 24.99,
        stock: 100,
        userId: users[4].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Graphics Card',
        price: 599.99,
        stock: 8,
        userId: users[4].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Power Supply',
        price: 89.99,
        stock: 22,
        userId: users[4].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },

      // Additional products distributed among users
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Headphones',
        price: 149.99,
        stock: 55,
        userId: users[0].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Microphone',
        price: 199.99,
        stock: 18,
        userId: users[1].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Router',
        price: 179.99,
        stock: 28,
        userId: users[2].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'Printer',
        price: 249.99,
        stock: 14,
        userId: users[3].id,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: Sequelize.literal('gen_random_uuid()'),
        name: 'SSD Drive',
        price: 159.99,
        stock: 32,
        userId: users[4].id,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    await queryInterface.bulkInsert('products', products, {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('products', null, {});
  }
};
