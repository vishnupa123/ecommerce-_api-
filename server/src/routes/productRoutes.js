import express from 'express';
import { 
    createProduct, 
    getAllProducts, 
    deleteProduct, 
    updateProduct, 
    getProductById 
} from '../controllers/productController.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/multer.js';
import { validateCreateProduct, validateUpdateProduct } from '../validators/productValidator.js';
import { validateResult } from '../middleware/validateMiddleware.js';

const router = express.Router();

// Multer fields configuration for 1 main image and multiple gallery images (max 5)
const cpUpload = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'images', maxCount: 5 }
]);

// Add product route with validation
router.post('/add', verifyAdmin, cpUpload, validateCreateProduct, validateResult, createProduct);

// Get all products route
router.get('/all', getAllProducts);

// Update product route with validation
router.patch('/:id', verifyAdmin, validateUpdateProduct, validateResult, updateProduct);

// Delete product route
router.delete('/:id', verifyAdmin, deleteProduct);

// Get single product by ID route
router.route('/:id').get(getProductById);

export default router;