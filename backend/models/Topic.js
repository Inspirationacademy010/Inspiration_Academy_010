// import mongoose from 'mongoose';
// import stepSchema from './Step.js';
// import Chapter from './Chapter.js';
// import Topic from './Topic.js';

// const questionSchema = new mongoose.Schema(
//   {
//     title: { type: String, required: true, trim: true },
//     subject: { type: String, required: true, trim: true },
//     className: {
//       type: String,
//       enum: ['8th', '9th', '10th', '11th', '12th'],
//       required: true,
//     },

//     // Auto-filled from chapterId/topicId
//     chapter: { type: String, trim: true },
//     chapterId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'Chapter',
//       required: true,
//     },

//     topic: { type: String, trim: true },
//     topicId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: 'Topic',
//       required: true,
//     },

//     steps: {
//       type: [stepSchema],
//       validate: {
//         validator: function (value) {
//           return Array.isArray(value) && value.length > 0;
//         },
//         message: 'At least one step is required for a question.',
//       },
//     },
//   },
//   { timestamps: true }
// );

// // Helper to populate names
// async function populateNames(doc) {
//   if (doc.chapterId) {
//     const chapterDoc = await Chapter.findById(doc.chapterId);
//     doc.chapter = chapterDoc ? chapterDoc.name : '';
//   }
//   if (doc.topicId) {
//     const topicDoc = await Topic.findById(doc.topicId);
//     doc.topic = topicDoc ? topicDoc.name : '';
//   }
// }

// // Pre-save for new or modified docs
// questionSchema.pre('save', async function (next) {
//   try {
//     await populateNames(this);
//     next();
//   } catch (err) {
//     next(err);
//   }
// });

// // Pre-update for findOneAndUpdate calls
// questionSchema.pre('findOneAndUpdate', async function (next) {
//   try {
//     const update = this.getUpdate();

//     // If IDs are in update, fetch their names
//     if (update.chapterId) {
//       const chapterDoc = await Chapter.findById(update.chapterId);
//       update.chapter = chapterDoc ? chapterDoc.name : '';
//     }
//     if (update.topicId) {
//       const topicDoc = await Topic.findById(update.topicId);
//       update.topic = topicDoc ? topicDoc.name : '';
//     }

//     this.setUpdate(update);
//     next();
//   } catch (err) {
//     next(err);
//   }
// });

// const Question = mongoose.model('Question', questionSchema);
// export default Question;
