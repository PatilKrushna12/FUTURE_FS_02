import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Admin name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 160,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
    },
    role: {
      type: String,
      enum: ['Owner', 'Admin', 'Manager'],
      default: 'Admin',
    },
    storeName: {
      type: String,
      default: 'MobileStore Showroom',
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
      maxlength: 30,
    },
  },
  {
    timestamps: true,
  }
);

export const Admin = mongoose.models.Admin || mongoose.model('Admin', adminSchema);
