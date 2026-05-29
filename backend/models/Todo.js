const mongoose = require('mongoose');

const TodoSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, default: '' },
  completed:   { type: Boolean, default: false },
  color:       { type: String, default: '#ffffff' },
  archived:    { type: Boolean, default: false },
  image:       { type: String, default: '' },
  createdAt:   { type: Date, default: Date.now },
});

module.exports = mongoose.model('Todo', TodoSchema);
