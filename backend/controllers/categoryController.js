const Category = require('../models/Category');
const catchAsync = require('../utils/catchAsync');

const getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find().sort('name');
  res.json({ categories });
});

const createCategory = catchAsync(async (req, res) => {
  const { name, icon, description } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Category name is required' });
  }

  const slug = name.toLowerCase().trim().replace(/\s+/g, '-');

  const category = await Category.create({ name, slug, icon, description });
  res.status(201).json({ message: 'Category added', category });
});

const deleteCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    return res.status(404).json({ message: 'Category not found' });
  }
  res.json({ message: 'Category removed' });
});

module.exports = { getCategories, createCategory, deleteCategory };
