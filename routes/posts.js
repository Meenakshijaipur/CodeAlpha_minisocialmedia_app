const express = require('express');
const { Post, User, Comment, Like } = require('../models');
const { authMiddleware } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// Create a post
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'content required' });

    const post = await Post.create({ content, userId: req.user.id });
    const full = await Post.findByPk(post.id, { include: [{ model: User, attributes: ['id','username','displayName'] }]});
    res.json(full);
  } catch(err) { console.error(err); res.status(500).json({ error: 'server error' }); }
});

// Get timeline (all posts, newest first) with optional ?user=username filter
router.get('/', async (req, res) => {
  try {
    const { user } = req.query;
    const where = user ? { '$User.username$': user } : {};
    const posts = await Post.findAll({
      include: [
        { model: User, attributes: ['id','username','displayName'] },
        { model: Comment, attributes: ['id','content','userId','createdAt'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    // For each post, fetch likes count
    const mapped = await Promise.all(posts.map(async p => {
      const likesCount = await Like.count({ where: { postId: p.id }});
      return { ...p.toJSON(), likesCount, comments: p.Comments || [] };
    }));
    res.json(mapped);
  } catch(err){ console.error(err); res.status(500).json({ error: 'server error' }); }
});

// Add comment
router.post('/:postId/comments', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    const postId = req.params.postId;
    if (!content) return res.status(400).json({ error: 'content required' });

    const post = await Post.findByPk(postId);
    if (!post) return res.status(404).json({ error: 'post not found' });

    const comment = await Comment.create({ content, postId: post.id, userId: req.user.id });
    res.json(comment);
  } catch(err){ console.error(err); res.status(500).json({ error: 'server error' }); }
});

// Like / Unlike
router.post('/:postId/like', authMiddleware, async (req, res) => {
  try {
    const postId = req.params.postId;
    const post = await Post.findByPk(postId);
    if (!post) return res.status(404).json({ error: 'post not found' });

    const existing = await Like.findOne({ where: { userId: req.user.id, postId }});
    if (existing) {
      await existing.destroy();
      const likesCount = await Like.count({ where: { postId }});
      return res.json({ liked: false, likesCount });
    } else {
      await Like.create({ userId: req.user.id, postId });
      const likesCount = await Like.count({ where: { postId }});
      return res.json({ liked: true, likesCount });
    }
  } catch(err){ console.error(err); res.status(500).json({ error: 'server error' }); }
});

module.exports = router;
