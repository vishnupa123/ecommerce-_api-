import express from 'express';
import { createCategory, getAllCategories } from '../controllers/categoryController.js';
import { verifyAdmin } from '../middleware/authMiddleware.js';
import { validateCreateCategory } from '../validators/categoryValidator.js';
import { validateResult } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post('/add', verifyAdmin, validateCreateCategory, validateResult, createCategory);
router.get('/all', verifyAdmin, getAllCategories);

export default router;