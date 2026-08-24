import Category from '../models/categoryModel.js';

// 1. Create Main Category or Child Category
export const createCategory = async (req, res, next) => {
    try {
        const { name, parent } = req.body;

        // Check if category name already exists
        const existingCategory = await Category.findOne({ name });
        if (existingCategory) {
            res.status(400);
            throw new Error('Category already exists');
        }

        // If parent ID is provided, verify if the parent category actually exists
        if (parent) {
            const parentCategory = await Category.findById(parent);
            if (!parentCategory) {
                res.status(400);
                throw new Error('Parent category not found. Invalid parent ID.');
            }
        }

        // Create new category (parent will be null if it's a main category)
        const newCategory = new Category({
            name,
            parent: parent || null
        });

        await newCategory.save();

        res.status(201).json({
            success: true,
            message: parent ? 'Child category created successfully' : 'Main category created successfully',
            category: newCategory
        });

    } catch (error) {
        next(error); // Passes error to the centralized error handler
    }
};

// 2. Get all categories with parent details populated
export const getAllCategories = async (req, res, next) => {
    try {
        const categories = await Category.find({}).populate('parent', 'name');
        
        res.status(200).json({
            success: true,
            count: categories.length,
            categories
        });
    } catch (error) {
        next(error); // Passes error to the centralized error handler
    }
};