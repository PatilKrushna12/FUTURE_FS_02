import mongoose from 'mongoose';

export const PRODUCT_CATEGORIES = [
  'Smartphones',
  'Mobile Accessories',
  'Audio & Earbuds',
  'Chargers & Cables',
  'Protection & Cases',
  'Wearables',
];

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 140,
    },
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
      maxlength: 80,
    },
    category: {
      type: String,
      enum: PRODUCT_CATEGORIES,
      default: 'Smartphones',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: 0,
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 600,
    },
    inStock: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ category: 1, brand: 1 });

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
