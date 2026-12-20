import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: [true, 'Lead reference is required'],
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Note content is required'],
      trim: true,
      maxlength: 2000,
    },
    authorName: {
      type: String,
      default: 'Store Admin',
      trim: true,
      maxlength: 100,
    },
  },
  {
    timestamps: true,
  }
);

export const Note = mongoose.models.Note || mongoose.model('Note', noteSchema);
