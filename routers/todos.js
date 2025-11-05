// 할 일(Todo) 관련 라우터를 정의합니다.
const express = require('express');
const Todo = require('../models/Todo');

const router = express.Router();

// GET /todos - 전체 할 일을 최신순으로 조회합니다.
router.get('/', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    return res.status(200).json(todos);
  } catch (err) {
    return res.status(500).json({ error: 'failed to fetch todos' });
  }
});

// POST /todos - 새로운 할 일을 생성합니다.
// body 예: { "title": "밥 먹기", "completed": false, "priority": "high", "urgency": "urgent" }
router.post('/', async (req, res) => {
  try {
    const { title, completed, priority, urgency } = req.body || {};
    if (typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({ error: 'title is required' });
    }
    const todo = await Todo.create({
      title: title.trim(),
      completed: Boolean(completed),
      priority: priority || 'normal',
      urgency: urgency || 'normal',
    });
    return res.status(201).json(todo);
  } catch (err) {
    return res.status(500).json({ error: 'failed to create todo' });
  }
});

// PUT /todos/:id - 특정 할 일을 수정합니다.
// body 예: { "title": "수정된 제목", "completed": true, "priority": "high", "urgency": "urgent" }
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed, priority, urgency } = req.body || {};
    const updateData = {};
    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length === 0) {
        return res.status(400).json({ error: 'title must be a non-empty string' });
      }
      updateData.title = title.trim();
    }
    if (completed !== undefined) updateData.completed = Boolean(completed);
    if (priority !== undefined) updateData.priority = priority;
    if (urgency !== undefined) updateData.urgency = urgency;

    const todo = await Todo.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
    if (!todo) {
      return res.status(404).json({ error: 'todo not found' });
    }
    return res.status(200).json(todo);
  } catch (err) {
    return res.status(500).json({ error: 'failed to update todo' });
  }
});

// DELETE /todos/all - 모든 할 일을 삭제합니다.
router.delete('/all', async (req, res) => {
  try {
    await Todo.deleteMany({});
    return res.status(200).json({ message: 'all todos deleted successfully' });
  } catch (err) {
    return res.status(500).json({ error: 'failed to delete all todos' });
  }
});

// DELETE /todos/:id - 특정 할 일을 삭제합니다.
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await Todo.findByIdAndDelete(id);
    if (!todo) {
      return res.status(404).json({ error: 'todo not found' });
    }
    return res.status(200).json({ message: 'todo deleted successfully' });
  } catch (err) {
    return res.status(500).json({ error: 'failed to delete todo' });
  }
});

module.exports = router;


