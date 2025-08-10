import express from 'express';
import {
  getFilteredQuestions,
  updateQuestion,
  deleteQuestion,
} from '../controllers/questionController.js';
import protect from '../middlewares/authMiddleware.js';
import adminOnly from '../middlewares/adminMiddleware.js';

const router = express.Router();

// router.use((req, res, next) => {
//   console.log('Inside /api/questions router, before auth');
//   next();
// });

// Admin-only routes
router.use(protect, adminOnly);

// Get filtered questions (subject, chapter, topic, className)
router.get('/', getFilteredQuestions);

// Update a question
router.put('/:id', updateQuestion);

// Delete a question
router.delete('/:id', deleteQuestion);

export default router;
