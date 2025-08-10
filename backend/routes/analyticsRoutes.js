import express from 'express';
import {
  getStudentAnalytics,
  getQuestionAnalytics,
  getCombinedAnalytics,
  getFilteredStudentAnalytics,
  getFilteredQuestionAnalytics,
} from '../controllers/analyticsController.js';
import protect from '../middlewares/authMiddleware.js';
import adminOnly from '../middlewares/adminMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/student/:id', getStudentAnalytics);
router.get('/student', getFilteredStudentAnalytics);

router.get('/question/:id', getQuestionAnalytics);
router.get('/question', getFilteredQuestionAnalytics);

router.get('/combined', getCombinedAnalytics);

export default router;
