import mongoose from 'mongoose';
import stepSchema from './Step.js'; // ✅ Use schema, not model

const questionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    chapter: {
      type: String,
      required: true,
    },
    topic: {
      type: String,
      required: true,
    },
    className: {
      type: String,
      enum: ['8th', '9th', '10th', '11th', '12th'],
      required: true,
    },
    steps: {
      type: [stepSchema],
      validate: {
        validator: function (value) {
          return Array.isArray(value) && value.length > 0;
        },
        message: 'At least one step is required for a question.',
      },
    },
  },
  { timestamps: true }
);

const Question = mongoose.model('Question', questionSchema);
export default Question;
