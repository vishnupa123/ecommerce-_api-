import { body, param } from 'express-validator';
import mongoose from 'mongoose';

// (createProduct)
export const validateCreateProduct = [
    body('name')
        .trim()
        .notEmpty().withMessage('Product name is required')
        .isLength({ min: 2 }).withMessage('Product name must be at least 2 characters long'),
    
    body('SKU')
        .trim()
        .notEmpty().withMessage('SKU is required'),
    
    body('description')
        .trim()
        .notEmpty().withMessage('Description is required'),
    
    body('price')
        .notEmpty().withMessage('Price is required')
        .isNumeric().withMessage('Price must be a number')
        .custom((value) => value > 0).withMessage('Price must be greater than zero'),
    
    body('salePrice')
        .optional()
        .isNumeric().withMessage('Sale price must be a number'),
    
    body('stock')
        .notEmpty().withMessage('Stock is required')
        .isInt({ min: 0 }).withMessage('Stock must be a valid non-negative integer'),
    
    body('category')
        .notEmpty().withMessage('Category ID is required')
        .custom((value) => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error('Invalid category ID format');
            }
            return true;
        }),
    
    body('status')
        .optional()
        .isIn(['Active', 'Inactive', 'Draft']).withMessage('Invalid status value')
];

// (updateProduct)
export const validateUpdateProduct = [
    param('id')
        .custom((value) => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error('Invalid product ID format');
            }
            return true;
        }),
    
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2 }).withMessage('Product name must be at least 2 characters long'),
    
    body('price')
        .optional()
        .isNumeric().withMessage('Price must be a number')
        .custom((value) => value > 0).withMessage('Price must be greater than zero'),
    
    body('stock')
        .optional()
        .isInt({ min: 0 }).withMessage('Stock must be a valid non-negative integer'),
    
    body('category')
        .optional()
        .custom((value) => {
            if (!mongoose.Types.ObjectId.isValid(value)) {
                throw new Error('Invalid category ID format');
            }
            return true;
        })
];