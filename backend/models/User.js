// models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['student', 'admin', 'alphaadmin'],
      default: 'student',
    },
    className: {
      type: String,
      enum: ['8th', '9th', '10th', '11th', '12th'], // only allowed values
      required: function () {
        return this.role === 'student';
      },
    },
    isApproved: { type: Boolean, default: false },
    completedQuestions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Question', // optional for frontend completion checks
      },
    ],
  },
  { timestamps: true }
);

// Password check
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

const User = mongoose.model('User', userSchema);
export default User;
