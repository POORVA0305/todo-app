const router = require('express').Router();
const Todo   = require('../models/Todo');

// GET todos — ?archived=true for archive tab, default returns active notes
router.get('/', async (req, res) => {
  try {
    const filter = req.query.archived === 'true'
      ? { archived: true }
      : { archived: { $ne: true } }; // includes docs where field is missing
    const todos = await Todo.find(filter).sort('-createdAt');
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create
router.post('/', async (req, res) => {
  try {
    const todo = await Todo.create(req.body);
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update (also used for archive/unarchive)
router.put('/:id', async (req, res) => {
  try {
    const todo = await Todo.findByIdAndUpdate(
      req.params.id, req.body, { new: true }
    );
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
