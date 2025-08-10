import Question from '../models/Question.js';

// ✅ 1. Get all questions with optional filters
export const getFilteredQuestions = async (req, res) => {
  try {
    const { subject, chapter, topic, className } = req.query;

    const filter = {};
    if (subject) filter.subject = subject;
    if (chapter) filter.chapter = chapter;
    if (topic) filter.topic = topic;
    if (className) filter.className = className;

    const questions = await Question.find(filter).lean();

    // Inject hint and content from the first step
    const enrichedQuestions = questions.map((q) => {
      const firstStep = q.steps?.[0] || {};
      return {
        ...q,
        hint: firstStep.hint || '',
        content: firstStep.content || '',
      };
    });

    res.json(enrichedQuestions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ 2. Edit/Update question
export const updateQuestion = async (req, res) => {
  try {
    const { title, subject, chapter, topic, className, steps } = req.body;

    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    if (title !== undefined) question.title = title;
    if (subject !== undefined) question.subject = subject;
    if (chapter !== undefined) question.chapter = chapter;
    if (topic !== undefined) question.topic = topic;
    if (className !== undefined) question.className = className;

    if (Array.isArray(steps)) {
      question.steps = steps.map((s, idx) => ({
        _id: s._id || undefined, // preserve existing step _id if any
        stepNumber: idx + 1,
        content: s.content || '',
        hint: s.hint || '',
      }));
    }

    const updatedQuestion = await question.save();
    res.json(updatedQuestion);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ 3. Delete question
export const deleteQuestion = async (req, res) => {
  try {
    const deleted = await Question.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  } 
};
