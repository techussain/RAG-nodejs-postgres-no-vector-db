const Product = require('../models/Product');
const User = require('../models/User');

// Get all products with user information
const getAllProducts = async () => {
  return await Product.findAll({
    include: [{
      model: User,
      as: 'user',
      attributes: ['id', 'name', 'email']
    }]
  });
};

// Get product by ID with user information
const getProductById = async (id) => {
  return await Product.findByPk(id, {
    include: [{
      model: User,
      as: 'user',
      attributes: ['id', 'name', 'email']
    }]
  });
};

// Create new product
const createProduct = async (productData) => {
  return await Product.create(productData);
};

// Update product
const updateProduct = async (id, productData) => {
  const product = await Product.findByPk(id);
  if (!product) {
    return null;
  }
  return await product.update(productData);
};

// Delete product
const deleteProduct = async (id) => {
  const product = await Product.findByPk(id);
  if (!product) {
    return false;
  }
  await product.destroy();
  return true;
};

// Get products by user ID
const getProductsByUserId = async (userId) => {
  return await Product.findAll({
    where: { userId },
    include: [{
      model: User,
      as: 'user',
      attributes: ['id', 'name', 'email']
    }]
  });
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByUserId
};
