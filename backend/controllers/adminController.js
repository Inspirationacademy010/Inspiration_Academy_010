import User from '../models/User.js';
import Question from '../models/Question.js';
import openai from '../config/gpt.js';

// ✅ Approve Student
export const approveStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    student.isApproved = true;
    await student.save();

    res.json({ message: 'Student approved successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Get Students (Pending or All, with optional class filter)
export const getStudents = async (req, res) => {
  try {
    const { all, class: classFilter } = req.query;

    const query = { role: 'student' };

    // Only pending if "all" is not true
    if (!all || all === 'false') {
      query.isApproved = false;
    }

    // Optional class filter
    if (classFilter && classFilter !== 'All') {
      query.className = classFilter;
    }

    const students = await User.find(query).select('-password');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Manual Question Creation
export const createQuestionManual = async (req, res) => {
  try {
    const { title, subject, chapter, topic, className, steps } = req.body;

    if (!title || !subject || !chapter || !topic || !className || !steps?.length) {
      return res.status(400).json({ message: 'All fields including steps are required' });
    }

    const question = await Question.create({
      title,
      subject,
      chapter,
      topic,
      className,
      steps,
    });

    res.status(201).json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ GPT Question Creation
export const createQuestionWithGPT = async (req, res) => {
  const { title, subject, chapter, topic, className } = req.body;

  if (!title || !subject || !chapter || !topic || !className) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const prompt = `Break the following math/science question into step-by-step solutions with hints in JSON format. 
Each step should have: stepNumber, content, and hint. 
Return ONLY valid JSON array.

Question: "${title}"`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0,
    });

    let steps;
    try {
      steps = JSON.parse(response.choices[0].message.content);
    } catch (err) {
      return res.status(500).json({ message: 'GPT returned invalid JSON format' });
    }

    // Validate steps format
    if (!Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ message: 'GPT did not generate valid steps' });
    }

    const newQuestion = await Question.create({
      title,
      subject,
      chapter,
      topic,
      className,
      steps,
    });

    res.status(201).json(newQuestion);
  } catch (error) {
    console.error('GPT Question Creation Error:', error);
    res.status(500).json({ message: 'GPT failed to generate steps' });
  }
};
