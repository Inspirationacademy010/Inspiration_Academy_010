import ActivityLog from '../models/ActivityLog.js';
import Question from '../models/Question.js';
import User from '../models/User.js';

// 1️⃣ Student-wise analytics by ID
export const getStudentAnalytics = async (req, res) => {
  try {
    const studentId = req.params.id;

    const logs = await ActivityLog.find({ user: studentId })
      .populate('question', 'title subject chapter topic className steps')
      .lean();

    const analytics = logs.map((log) => ({
      questionId: log.question._id,
      title: log.question.title,
      subject: log.question.subject,
      chapter: log.question.chapter,
      topic: log.question.topic,
      className: log.question.className,
      stepsClicked: log.clickedSteps.map((step) => ({
        stepNumber: step.stepNumber,
        clickedAt: step.clickedAt,
        content: log.question.steps[step.stepNumber - 1]?.content || '',
        hint: log.question.steps[step.stepNumber - 1]?.hint || '',
      })),
      totalSteps: log.question.steps.length,
      isCompleted: log.isCompleted,
    }));

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2️⃣ Question-wise analytics
export const getQuestionAnalytics = async (req, res) => {
  try {
    const questionId = req.params.id;
    const filters = req.query;

    // 1. Filtered questions (e.g., /analytics/question?subject=Math)
    if (!questionId && Object.keys(filters).length) {
      const { subject, chapter, topic } = filters;
      const filter = {};
      if (subject) filter.subject = subject;
      if (chapter) filter.chapter = chapter;
      if (topic) filter.topic = topic;

      const questions = await Question.find(filter).lean();
      const questionIds = questions.map((q) => q._id);

      const logs = await ActivityLog.find({ question: { $in: questionIds } })
        .populate('user', 'name email')
        .lean();

      const analytics = questions.map((q) => {
        const qLogs = logs.filter(
          (log) => log.question.toString() === q._id.toString()
        );

        const stepAnalytics = {};
        let totalCompletions = 0;
        const students = [];

        qLogs.forEach((log) => {
          if (log.isCompleted) totalCompletions++;

          log.clickedSteps.forEach((step) => {
            stepAnalytics[step.stepNumber] =
              (stepAnalytics[step.stepNumber] || 0) + 1;
          });

          if (log.user) {
            students.push({
              name: log.user.name,
              email: log.user.email,
              isCompleted: log.isCompleted || false,
              stepsClicked: log.clickedSteps.map((step) => ({
                stepNumber: step.stepNumber,
                content: step.content,
                hint: step.hint,
                clickedAt: step.clickedAt,
              })),
            });
          }
        });

        return {
          questionId: q._id,
          title: q.title,
          subject: q.subject,
          chapter: q.chapter,
          topic: q.topic,
          className: q.className,
          totalAttempts: qLogs.length,
          totalCompletions,
          completionRate: qLogs.length
            ? ((totalCompletions / qLogs.length) * 100).toFixed(2) + '%'
            : '0%',
          stepClicks: stepAnalytics,
          studentsAttempted: students,
        };
      });

      return res.json(analytics);
    }

    // 2. Analytics by specific question ID
    const logs = await ActivityLog.find({ question: questionId })
      .populate('user', 'name email')
      .lean();

    const stepAnalytics = {};
    let totalCompletions = 0;
    const students = [];

    logs.forEach((log) => {
      if (log.isCompleted) totalCompletions++;

      log.clickedSteps.forEach((step) => {
        stepAnalytics[step.stepNumber] =
          (stepAnalytics[step.stepNumber] || 0) + 1;
      });

      if (log.user) {
        students.push({
          name: log.user.name,
          email: log.user.email,
          isCompleted: log.isCompleted || false,
          stepsClicked: log.clickedSteps.map((step) => ({
            stepNumber: step.stepNumber,
            content: step.content,
            hint: step.hint,
            clickedAt: step.clickedAt,
          })),
        });
      }
    });

    return res.json({
      questionId,
      totalAttempts: logs.length,
      totalCompletions,
      completionRate: logs.length
        ? ((totalCompletions / logs.length) * 100).toFixed(2) + '%'
        : '0%',
      stepClicks: stepAnalytics,
      studentsAttempted: students,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
// 3️⃣ Combined analytics for Admin
export const getCombinedAnalytics = async (req, res) => {
  try {
    const { subject, chapter, topic, className } = req.query;

    const filter = {};
    if (subject) filter.subject = subject;
    if (chapter) filter.chapter = chapter;
    if (topic) filter.topic = topic;
    if (className) filter.className = className;

    const questions = await Question.find(filter).lean();
    const questionIds = questions.map((q) => q._id);

    const logs = await ActivityLog.find({ question: { $in: questionIds } }).lean();

    const analytics = questions.map((q) => {
      const qLogs = logs.filter((log) => log.question.toString() === q._id.toString());
      const stepAnalytics = {};
      let totalCompletions = 0;

      qLogs.forEach((log) => {
        if (log.isCompleted) totalCompletions++;
        log.clickedSteps.forEach((step) => {
          stepAnalytics[step.stepNumber] = (stepAnalytics[step.stepNumber] || 0) + 1;
        });
      });

      return {
        questionId: q._id,
        title: q.title,
        subject: q.subject,
        chapter: q.chapter,
        topic: q.topic,
        className: q.className,
        totalAttempts: qLogs.length,
        totalCompletions,
        completionRate: qLogs.length
          ? ((totalCompletions / qLogs.length) * 100).toFixed(2) + '%'
          : '0%',
        stepClicks: stepAnalytics,
      };
    });

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 4️⃣ Student analytics by filters
export const getFilteredStudentAnalytics = async (req, res) => {
  try {
    const { name, email, className } = req.query;

    if (!name && !email && !className) {
      return res.status(400).json({ message: 'Provide at least name, email, or className' });
    }

    const query = { role: 'student' };
    if (name) query.name = { $regex: name, $options: 'i' };
    if (email) query.email = { $regex: email, $options: 'i' };
    if (className) query.className = className;

    const users = await User.find(query);
    if (!users.length) return res.json([]);

    const userIds = users.map((u) => u._id);

    const logs = await ActivityLog.find({ user: { $in: userIds } })
      .populate('question', 'title subject chapter topic className steps')
      .lean();

    const analytics = logs.map((log) => ({
      questionId: log.question._id,
      title: log.question.title,
      subject: log.question.subject,
      chapter: log.question.chapter,
      topic: log.question.topic,
      className: log.question.className,
      stepsClicked: log.clickedSteps.map((step) => ({
        stepNumber: step.stepNumber,
        clickedAt: step.clickedAt,
        content: log.question.steps[step.stepNumber - 1]?.content || '',
        hint: log.question.steps[step.stepNumber - 1]?.hint || '',
      })),
      totalSteps: log.question.steps.length,
      isCompleted: log.isCompleted,
    }));

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 5️⃣ Question analytics by filters
export const getFilteredQuestionAnalytics = async (req, res) => {
  try {
    const { subject, chapter, topic } = req.query;

    if (!subject && !chapter && !topic) {
      return res.status(400).json({ message: 'Provide at least subject, chapter, or topic' });
    }

    const filter = {};
    if (subject) filter.subject = { $regex: subject, $options: 'i' };
    if (chapter) filter.chapter = { $regex: chapter, $options: 'i' };
    if (topic) filter.topic = { $regex: topic, $options: 'i' };

    const questions = await Question.find(filter);
    if (!questions.length) return res.json([]);

    const questionIds = questions.map((q) => q._id);

    const logs = await ActivityLog.find({ question: { $in: questionIds } }).lean();

    const analytics = questions.map((q) => {
      const qLogs = logs.filter((log) => log.question.toString() === q._id.toString());
      const stepAnalytics = {};
      let totalCompletions = 0;

      qLogs.forEach((log) => {
        if (log.isCompleted) totalCompletions++;
        log.clickedSteps.forEach((step) => {
          stepAnalytics[step.stepNumber] = (stepAnalytics[step.stepNumber] || 0) + 1;
        });
      });

      return {
        questionId: q._id,
        title: q.title,
        subject: q.subject,
        chapter: q.chapter,
        topic: q.topic,
        className: q.className,
        totalAttempts: qLogs.length,
        totalCompletions,
        completionRate: qLogs.length
          ? ((totalCompletions / qLogs.length) * 100).toFixed(2) + '%'
          : '0%',
        stepClicks: stepAnalytics,
      };
    });

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
