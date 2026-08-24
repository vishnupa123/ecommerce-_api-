import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    SKU: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    salePrice: { type: Number },
    category: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Category', 
        required: true 
    },
    image: { type: String },
    images: [{ type: String }],
    stock: { type: Number, default: 0 },
    status: { type: String, default: 'Active' }
}, { timestamps: true });

// Add text index for product search and category filtering
productSchema.index({ name: 'text', category: 1 });

const Product = mongoose.model('Product', productSchema);
export default Product;