import Question from '../models/Question.js';
import ActivityLog from '../models/ActivityLog.js';
import User from '../models/User.js';

// Get all questions by student's class
export const getClassQuestions = async (req, res) => {
  try {
    const { className } = req.user; // comes from authMiddleware
    const questions = await Question.find({ className });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get question by ID
export const getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ message: 'Question not found' });
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// import ActivityLog from '../models/ActivityLog.js';
// import Question from '../models/Question.js';

// ✅ Record Step Click
export const recordStepClick = async (req, res) => {
  try {
    const { questionId, stepNumber } = req.body;
    const userId = req.user._id;

    const question = await Question.findById(questionId);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    // Check if step exists
    const totalSteps = question.steps.length;
    const stepExists = question.steps.some((s) => s.stepNumber === stepNumber);
    if (!stepExists)
      return res.status(400).json({ message: 'Invalid step number' });

    // Find existing log or create new one
    let log = await ActivityLog.findOne({ user: userId, question: questionId });

    if (!log) {
      log = await ActivityLog.create({
        user: userId,
        question: questionId,
        clickedSteps: [{ stepNumber }],
        isCompleted: totalSteps === 1, // completed if only one step
      });

      return res.status(201).json({ message: 'Step recorded', log });
    }

    // If step is already clicked, just return log
    if (log.clickedSteps.some((s) => s.stepNumber === stepNumber)) {
      return res.status(200).json({ message: 'Step already recorded', log });
    }

    // Add new step click
    log.clickedSteps.push({ stepNumber });

    // Mark as completed if all steps clicked
    const clickedStepNumbers = log.clickedSteps.map((s) => s.stepNumber);
    log.isCompleted = clickedStepNumbers.length === totalSteps;

    await log.save();

    return res.status(201).json({ message: 'Step recorded', log });
  } catch (error) {
    console.error('Step Click Error:', error);
    res.status(500).json({ message: 'Failed to record step click' });
  }
};
