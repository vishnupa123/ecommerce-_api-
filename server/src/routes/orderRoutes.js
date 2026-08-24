import express from 'express';
import { 
    addOrderItems, 
    updateOrderStatus, 
    getMyOrders, 
    getAllOrders, 
    getOrderById, 
    getAdminOrderById 
} from '../controllers/orderController.js';
import { verifyToken, verifyAdmin } from '../middleware/authMiddleware.js';
import { validateCreateOrder, validateOrderStatusUpdate } from '../validators/orderValidator.js';
import { validateResult } from '../middleware/validateMiddleware.js';

const router = express.Router();

// Customer route to place an order AND Admin route to get all orders
router.route('/')
  .post(verifyToken, validateCreateOrder, validateResult, addOrderItems)
  .get(verifyToken, verifyAdmin, getAllOrders);

// Customer get own orders route
router.route('/myorders').get(verifyToken, getMyOrders);

// Admin route to update order status
router.route('/:id/status').patch(verifyToken, verifyAdmin, validateOrderStatusUpdate, validateResult, updateOrderStatus);

// Admin specific order route (placed above generic :id to prevent route conflict)
router.get('/admin/:id', verifyToken, verifyAdmin, getAdminOrderById);

// Customer/Admin route to get order details by ID
router.route('/:id').get(verifyToken, getOrderById);

export default router;