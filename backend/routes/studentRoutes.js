import express from 'express';
import {
  getClassQuestions,
  getQuestionById,
  recordStepClick,
} from '../controllers/studentController.js';
import protect from '../middlewares/authMiddleware.js';

const router = express.Router();

// All student routes require login
router.use(protect);

// Get all questions for the student's class
router.get('/questions', getClassQuestions);

// Get details of a single question by ID
router.get('/questions/:id', getQuestionById);

// Record a step click in activity log
router.post('/step-click', recordStepClick);

export default router;
