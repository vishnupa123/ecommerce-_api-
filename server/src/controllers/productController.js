import Product from '../models/productModel.js';
import Category from '../models/categoryModel.js';
import cloudinary from '../config/cloudinary.js';
import streamifier from 'streamifier';

// Helper function to upload buffer to Cloudinary using stream
const uploadToCloudinary = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        let stream = cloudinary.uploader.upload_stream(
            { folder: 'ecommerce-products' },
            (error, result) => {
                if (result) resolve(result);
                else reject(error);
            }
        );
        streamifier.createReadStream(fileBuffer).pipe(stream);
    });
};

// Create Product Controller
export const createProduct = async (req, res, next) => {
    try {
        const { name, SKU, description, price, salePrice, stock, category, status } = req.body;

        // 1. Check if required fields are provided
        if (!name || !SKU || !description || !price || !stock || !category) {
            res.status(400);
            throw new Error('Please fill all required fields (name, SKU, description, price, stock, category)');
        }

        // 2. Verify if category exists (Parent or Child category ID)
        const categoryExists = await Category.findById(category);
        if (!categoryExists) {
            res.status(400);
            throw new Error('Invalid category ID. Category does not exist.');
        }

        // 3. Optional Image Handling 
        let mainImageUrl = '';
        let galleryImageUrls = [];

        if (req.files) {
            if (req.files.image && req.files.image[0]) {
                const mainImageResult = await uploadToCloudinary(req.files.image[0].buffer);
                mainImageUrl = mainImageResult.secure_url;
            }
            if (req.files.images) {
                for (let file of req.files.images) {
                    const resUpload = await uploadToCloudinary(file.buffer);
                    galleryImageUrls.push(resUpload.secure_url);
                }
            }
        }

        // 4. Create and save product in Database
        let product = await Product.create({
            name,
            SKU,
            description,
            price,
            salePrice: salePrice || price,
            stock,
            category,
            status: status || 'Active',
            image: mainImageUrl,
            images: galleryImageUrls
        });

        // Populate category details for response
        product = await product.populate('category', 'name parent');

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product
        });

    } catch (error) {
        next(error);
    }
};

// Get all products with search, filtering, sorting, and pagination
export const getAllProducts = async (req, res, next) => {
    try {
        const { category, search, minPrice, maxPrice, sort, page = 1, limit = 10 } = req.query;
        
        let query = {};

        // 1. Category Filtering (Parent & Child Hierarchy Support)
        if (category) {
            const childCategories = await Category.find({ parent: category });
            const categoryIds = [category, ...childCategories.map(cat => cat._id)];
            query.category = { $in: categoryIds };
        }

        // 2. Search Filter (by name or SKU)
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { SKU: { $regex: search, $options: 'i' } }
            ];
        }

        // 3. Price Filtering
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Pagination setup
        const skip = (Number(page) - 1) * Number(limit);
        
        let productsQuery = Product.find(query).populate('category', 'name parent');

        // Sorting
        if (sort) {
            const sortBy = sort.split(',').join(' ');
            productsQuery = productsQuery.sort(sortBy);
        } else {
            productsQuery = productsQuery.sort('-createdAt');
        }

        // Execute pagination
        productsQuery = productsQuery.skip(skip).limit(Number(limit));

        const products = await productsQuery;
        const totalProducts = await Product.countDocuments(query);

        res.status(200).json({
            success: true,
            currentPage: Number(page),
            totalPages: Math.ceil(totalProducts / limit),
            totalProducts,
            count: products.length,
            products
        });

    } catch (error) {
        next(error);
    }
};

// Delete Product Controller
export const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        await product.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// Update Product Controller
export const updateProduct = async (req, res, next) => {
    try {
        const { id } = req.params;

        let product = await Product.findById(id);
        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        Object.keys(req.body).forEach((key) => {
            product[key] = req.body[key];
        });

        const updatedProduct = await product.save();
        const populatedProduct = await updatedProduct.populate('category', 'name description');

        res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            product: populatedProduct
        });
    } catch (error) {
        next(error);
    }
};

// Get Single Product by ID Controller
export const getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id).populate('category', 'name');

        if (!product) {
            res.status(404);
            throw new Error('Product not found');
        }

        res.status(200).json({
            success: true,
            product
        });
    } catch (error) {
        next(error);
    }
};