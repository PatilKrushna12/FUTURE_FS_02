import mongoose from 'mongoose';

export const LEAD_SOURCES = [
  'Website Contact Form',
  'Walk-in Customer',
  'Instagram',
  'Facebook',
  'WhatsApp',
  'Referral',
  'Other',
];

export const LEAD_STATUSES = ['New', 'Contacted', 'Converted'];

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: 30,
    },
    product: {
      type: String,
      required: [true, 'Product of interest is required'],
      trim: true,
      maxlength: 120,
    },
    source: {
      type: String,
      enum: LEAD_SOURCES,
      default: 'Website Contact Form',
    },
    status: {
      type: String,
      enum: LEAD_STATUSES,
      default: 'New',
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    estimatedValue: {
      type: Number,
      default: 0,
      min: 0,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
  }
);

leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ source: 1 });
leadSchema.index({ product: 1 });
leadSchema.index({ email: 1 });
leadSchema.index({ name: 'text', email: 'text', phone: 'text', product: 'text' });

export const Lead = mongoose.models.Lead || mongoose.model('Lead', leadSchema);
