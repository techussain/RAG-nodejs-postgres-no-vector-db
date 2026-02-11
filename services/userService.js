const User = require('../models/User');
const Product = require('../models/Product');

// Get all users with their products
const getAllUsers = async () => {
  return await User.findAll({
    include: [{
      model: Product,
      as: 'products',
      attributes: ['id', 'name', 'price', 'stock']
    }]
  });
};

// Get user by ID with products
const getUserById = async (id) => {
  return await User.findByPk(id, {
    include: [{
      model: Product,
      as: 'products',
      attributes: ['id', 'name', 'price', 'stock']
    }]
  });
};

// Create new user
const createUser = async (userData) => {
  return await User.create(userData);
};

// Update user
const updateUser = async (id, userData) => {
  const user = await User.findByPk(id);
  if (!user) {
    return null;
  }
  return await user.update(userData);
};

// Delete user
const deleteUser = async (id) => {
  const user = await User.findByPk(id);
  if (!user) {
    return false;
  }
  await user.destroy();
  return true;
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
