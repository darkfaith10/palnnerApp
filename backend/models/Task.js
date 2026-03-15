const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    level: {
      type: String,
      enum: ['year', 'month', 'week', 'day'],
      required: [true, 'Level is required'],
    },
    // For year tasks: year is set
    year: { type: Number, default: null },
    // For month tasks: year + month (1-12)
    month: { type: Number, default: null },
    // For week tasks: Monday date string "YYYY-MM-DD"
    weekStart: { type: String, default: null },
    // For day tasks: specific date string "YYYY-MM-DD"
    date: { type: String, default: null },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

taskSchema.index({ level: 1, year: 1 });
taskSchema.index({ level: 1, year: 1, month: 1 });
taskSchema.index({ level: 1, weekStart: 1 });
taskSchema.index({ level: 1, date: 1 });

module.exports = mongoose.model('Task', taskSchema);
