const express = require('express');
const { User, Follow, Post } = require('../models');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Get profile by username
router.get('/:username', async (req, res) => {
  try {
    const username = req.params.username;
    const user = await User.findOne({
      where: { username },
      attributes: ['id', 'username', 'displayName', 'bio', 'createdAt', 'updatedAt']
    });
    if (!user) return res.status(404).json({ error: 'user not found' });

    // count followers and following and posts
    const followersCount = await Follow.count({ where: { followingId: user.id } });
    const followingCount = await Follow.count({ where: { followerId: user.id } });
    const postsCount = await Post.count({ where: { userId: user.id } });

    res.json({ user, followersCount, followingCount, postsCount });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

// Follow/unfollow
router.post('/:username/follow', authMiddleware, async (req, res) => {
  try {
    const target = await User.findOne({ where: { username: req.params.username }});
    if (!target) return res.status(404).json({ error: 'user not found' });
    if (target.id === req.user.id) return res.status(400).json({ error: 'cannot follow yourself' });

    const existing = await Follow.findOne({ where: { followerId: req.user.id, followingId: target.id }});
    if (existing) {
      // unfollow
      await existing.destroy();
      return res.json({ following: false });
    } else {
      await Follow.create({ followerId: req.user.id, followingId: target.id });
      return res.json({ following: true });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

// get followers and following lists (basic)
router.get('/:username/followers', async (req, res) => {
  try {
    const target = await User.findOne({ where: { username: req.params.username }});
    if (!target) return res.status(404).json({ error: 'user not found' });

    const followers = await target.getFollowers({ attributes: ['id','username','displayName'] });
    res.json({ followers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
});

module.exports = router;
