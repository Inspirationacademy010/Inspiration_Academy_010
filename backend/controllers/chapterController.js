// import Chapter from '../models/Chapter.js';

// // Create a new chapter
// export const createChapter = async (req, res) => {
//   try {
//     const { name, className } = req.body;
//     if (!name || !className) {
//       return res.status(400).json({ message: 'Name and className are required' });
//     }

//     const existing = await Chapter.findOne({ name, className });
//     if (existing) {
//       return res.status(400).json({ message: 'Chapter already exists for this class' });
//     }

//     const chapter = await Chapter.create({ name, className });
//     res.status(201).json(chapter);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // Get all chapters (optionally filter by class)
// export const getChapters = async (req, res) => {
//   try {
//     const { className } = req.query;
//     const filter = {};
//     if (className) filter.className = className;

//     const chapters = await Chapter.find(filter).sort({ createdAt: 1 });
//     res.json(chapters);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // Update a chapter by ID
// export const updateChapter = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { name, className } = req.body;

//     const chapter = await Chapter.findById(id);
//     if (!chapter) return res.status(404).json({ message: 'Chapter not found' });

//     if (name) chapter.name = name;
//     if (className) chapter.className = className;

//     await chapter.save();
//     res.json(chapter);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // Delete a chapter by ID
// export const deleteChapter = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const chapter = await Chapter.findById(id);
//     if (!chapter) return res.status(404).json({ message: 'Chapter not found' });

//     await chapter.remove();
//     res.json({ message: 'Chapter deleted successfully' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };
