const os = require('os');
const express = require('express');
const mongoose = require('mongoose');
const Task = require('./models/task');

function dbConnected() {
  return mongoose.connection.readyState === 1;
}

// Rejects requests with 503 while MongoDB is not connected,
// instead of letting them hang until Mongoose times out.
function requireDb(req, res, next) {
  if (!dbConnected()) {
    return res.status(503).json({ error: 'database unavailable' });
  }
  next();
}

function requireValidId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'invalid task id' });
  }
  next();
}

function createApp() {
  const app = express();
  app.use(express.json());

  // Liveness: the process is up and serving HTTP. Does not check the database.
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      version: process.env.APP_VERSION || 'dev',
      hostname: os.hostname(),
    });
  });

  // Readiness: the API can do real work (the database is connected).
  app.get('/api/ready', (req, res) => {
    const ready = dbConnected();
    res.status(ready ? 200 : 503).json({
      status: ready ? 'ready' : 'not ready',
      db: ready ? 'connected' : 'disconnected',
    });
  });

  app.get('/api/tasks', requireDb, async (req, res) => {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  });

  function validateTitle(req, res, next) {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title) {
      return res.status(400).json({ error: 'title is required' });
    }
    if (title.length > 200) {
      return res.status(400).json({ error: 'title must be 200 characters or fewer' });
    }
    req.body.title = title;
    next();
  }

  app.post('/api/tasks', validateTitle, requireDb, async (req, res) => {
    const task = await Task.create({ title: req.body.title });
    res.status(201).json(task);
  });

  app.patch('/api/tasks/:id', requireValidId, requireDb, async (req, res) => {
    if (typeof req.body?.done !== 'boolean') {
      return res.status(400).json({ error: 'done must be true or false' });
    }
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { done: req.body.done },
      { new: true }
    );
    if (!task) return res.status(404).json({ error: 'task not found' });
    res.json(task);
  });

  app.delete('/api/tasks/:id', requireValidId, requireDb, async (req, res) => {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: 'task not found' });
    res.status(204).end();
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'not found' });
  });

  // Express 5 forwards errors from async handlers here.
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  });

  return app;
}

module.exports = { createApp };
