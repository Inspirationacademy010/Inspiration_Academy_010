// import Topic from '../models/Topic.js';
// import Chapter from '../models/Chapter.js';

// // Create a new topic
// export const createTopic = async (req, res) => {
//   try {
//     const { name, className, chapterId } = req.body;

//     if (!name || !className || !chapterId) {
//       return res.status(400).json({ message: 'Name, className, and chapterId are required' });
//     }

//     // Validate chapterId exists and belongs to the className
//     const chapter = await Chapter.findById(chapterId);
//     if (!chapter) {
//       return res.status(400).json({ message: 'Invalid chapterId' });
//     }
//     if (chapter.className !== className) {
//       return res.status(400).json({ message: 'chapterId does not belong to the given className' });
//     }

//     // Check if topic with same name, className, chapterId exists
//     const existing = await Topic.findOne({ name, className, chapterId });
//     if (existing) {
//       return res.status(400).json({ message: 'Topic already exists for this chapter and class' });
//     }

//     const topic = await Topic.create({ name, className, chapterId });
//     res.status(201).json(topic);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // Get all topics, optionally filtered by className or chapterId
// export const getTopics = async (req, res) => {
//   try {
//     const { className, chapterId } = req.query;
//     const filter = {};

//     if (className) filter.className = className;
//     if (chapterId) filter.chapterId = chapterId;

//     const topics = await Topic.find(filter).sort({ createdAt: 1 });
//     res.json(topics);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // Update a topic by ID
// export const updateTopic = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { name, className, chapterId } = req.body;

//     const topic = await Topic.findById(id);
//     if (!topic) return res.status(404).json({ message: 'Topic not found' });

//     if (chapterId) {
//       const chapter = await Chapter.findById(chapterId);
//       if (!chapter) return res.status(400).json({ message: 'Invalid chapterId' });
//       if (className && chapter.className !== className) {
//         return res.status(400).json({ message: 'chapterId does not belong to the given className' });
//       }
//       topic.chapterId = chapterId;
//     }

//     if (name) topic.name = name;
//     if (className) topic.className = className;

//     await topic.save();
//     res.json(topic);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // Delete a topic by ID
// export const deleteTopic = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const topic = await Topic.findById(id);
//     if (!topic) return res.status(404).json({ message: 'Topic not found' });

//     await topic.remove();
//     res.json({ message: 'Topic deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };
