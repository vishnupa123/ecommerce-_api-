import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    parent: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        default: null
    }
}, { timestamps: true });

// Add index for fast category lookup by name and parent relationship
categorySchema.index({ name: 1, parent: 1 });

const Category = mongoose.model('Category', categorySchema);
export default Category;