const express = require('express');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { SECRET } = require('../middleware/auth');

const router = express.Router();

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { username, password, displayName, bio } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'username and password required' });

    const existing = await User.findOne({ where: { username } });
    if (existing) return res.status(400).json({ error: 'username taken' });

    const user = User.build({ username, displayName: displayName || username, bio: bio || '' });
    await user.setPassword(password);
    await user.save();

    const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' });
    res.json({ user: user.toJSON(), token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'username and password required' });

    const user = await User.findOne({ where: { username } });
    if (!user) return res.status(400).json({ error: 'invalid credentials' });

    const ok = await user.validatePassword(password);
    if (!ok) return res.status(400).json({ error: 'invalid credentials' });

    const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '7d' });
    res.json({ user: user.toJSON(), token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

module.exports = router;
