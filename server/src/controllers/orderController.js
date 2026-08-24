import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';

// @desc    Create new order & reduce product stock
// @route   POST /api/orders
// @access  Private (Customer)
export const addOrderItems = async (req, res, next) => {
  try {
    const { orderItems, shippingAddress } = req.body;

    if (!orderItems || orderItems.length === 0) {
      res.status(400);
      throw new Error('No order items');
    }

    let calculatedTotalPrice = 0;
    const verifiedOrderItems = [];

    // Check stock, get actual price from DB, and calculate total price securely
    for (let item of orderItems) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        res.status(404);
        throw new Error(`Product not found: ${item.product}`);
      }

      if (product.stock < item.quantity) {
        res.status(400);
        throw new Error(`Insufficient stock for product: ${product.name}`);
      }

      // Reduce the stock
      product.stock -= item.quantity;
      await product.save();

      // Add to calculated total (using database price for security)
      calculatedTotalPrice += product.price * item.quantity;

      verifiedOrderItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price 
      });
    }

    // Create the order with server-calculated total price
    const order = new Order({
      user: req.user._id,
      orderItems: verifiedOrderItems,
      shippingAddress,
      totalPrice: calculatedTotalPrice,
      status: 'Pending'
    });

    const createdOrder = await order.save();
    res.status(201).json({
      success: true,
      createdOrder
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin)
// @route   PATCH /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      res.status(400);
      throw new Error('Invalid status value');
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Optional: If order is cancelled by admin, restore product stock back
    if (status === 'Cancelled' && order.status !== 'Cancelled') {
      for (let item of order.orderItems) {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock += item.quantity;
          await product.save();
        }
      }
    }

    order.status = status;
    const updatedOrder = await order.save();

    res.status(200).json({ 
      success: true, 
      message: 'Order status updated successfully', 
      updatedOrder 
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in customer orders
// @route   GET /api/orders/myorders
// @access  Private (Customer)
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).populate('orderItems.product', 'name image price');
    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'id name email')
      .populate('orderItems.product', 'name price');
    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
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

// @desc    Get single order by ID (Customer - Owner or Admin)
// @route   GET /api/orders/:id
// @access  Private (Customer/Admin)
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('orderItems.product', 'name image price');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    // Check if the user is an Admin or the owner of the order
    if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single order by ID for Admin
// @route   GET /api/orders/admin/:id
// @access  Private/Admin
export const getAdminOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('orderItems.product', 'name price sku');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    next(error);
  }
};