import mongoose from 'mongoose';

const stepSchema = new mongoose.Schema({
  stepNumber: {
    type: Number,
    required: true,
  },
  // Stores rich text (HTML) content from TipTap editor
  content: {
    type: String,
    required: true,
  },
  // Stores rich text (HTML) hint from TipTap editor
  hint: {
    type: String,
    required: true,
  },
});

export default stepSchema;
