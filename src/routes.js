const r = require('express').Router(), bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken');
const { User, Post, Comment } = require('./models');
const secret = () => process.env.JWT_SECRET || 'dev_secret';
const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
const fail = (s, m) => Object.assign(new Error(m), { status: s });
const auth = (req, res, next) => {
  try { req.user = jwt.verify((req.headers.authorization || '').split(' ')[1], secret()); next(); }
  catch { next(fail(401, 'Please login first')); }
};
const sign = u => jwt.sign({ id: u._id, role: u.role, name: u.name }, secret(), { expiresIn: '7d' });
const pub = u => ({ id: u._id, name: u.name, email: u.email, role: u.role });
const can = (req, ownerId) => String(ownerId) === req.user.id || req.user.role === 'admin';
const tags = t => (Array.isArray(t) ? t : []).map(x => String(x).trim().toLowerCase()).filter(Boolean).slice(0, 5);

// ---- Auth ----
r.post('/auth/register', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) throw fail(400, 'Name, email and a 6+ character password are required');
  if (await User.findOne({ email: email.toLowerCase() })) throw fail(400, 'Email already registered');
  const u = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(u), user: pub(u) });
}));
r.post('/auth/login', wrap(async (req, res) => {
  const u = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!u || !(await bcrypt.compare(req.body.password || '', u.password))) throw fail(401, 'Invalid email or password');
  res.json({ token: sign(u), user: pub(u) });
}));

// ---- Posts ----
r.get('/posts', wrap(async (req, res) => {
  const q = {};
  if (req.query.search) { const re = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); q.$or = [{ title: re }, { content: re }]; }
  if (req.query.tag) q.tags = req.query.tag;
  const posts = await Post.find(q).populate('author', 'name').sort('-createdAt').lean();
  const n = Object.fromEntries((await Comment.aggregate([{ $group: { _id: '$post', n: { $sum: 1 } } }])).map(c => [c._id, c.n]));
  res.json(posts.map(p => ({ ...p, content: p.content.slice(0, 180), comments: n[p._id] || 0 })));
}));
r.get('/posts/:id', wrap(async (req, res) => {
  const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true }).populate('author', 'name').lean();
  if (!post) throw fail(404, 'Post not found');
  res.json({ post, comments: await Comment.find({ post: post._id }).populate('author', 'name').sort('createdAt').lean() });
}));
r.post('/posts', auth, wrap(async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) throw fail(400, 'Title and content are required');
  res.status(201).json(await Post.create({ title, content, tags: tags(req.body.tags), author: req.user.id }));
}));
r.put('/posts/:id', auth, wrap(async (req, res) => {
  const p = await Post.findById(req.params.id); if (!p) throw fail(404, 'Post not found');
  if (!can(req, p.author)) throw fail(403, 'You can only edit your own posts');
  Object.assign(p, { title: req.body.title || p.title, content: req.body.content || p.content, tags: tags(req.body.tags) });
  res.json(await p.save());
}));
r.delete('/posts/:id', auth, wrap(async (req, res) => {
  const p = await Post.findById(req.params.id); if (!p) throw fail(404, 'Post not found');
  if (!can(req, p.author)) throw fail(403, 'You can only delete your own posts');
  await Comment.deleteMany({ post: p._id }); await p.deleteOne(); res.json({ ok: true });
}));

// ---- Comments ----
r.post('/posts/:id/comments', auth, wrap(async (req, res) => {
  if (!req.body.text?.trim()) throw fail(400, 'Comment cannot be empty');
  if (!(await Post.exists({ _id: req.params.id }))) throw fail(404, 'Post not found');
  res.status(201).json(await Comment.create({ post: req.params.id, author: req.user.id, text: req.body.text.trim() }));
}));
r.delete('/comments/:id', auth, wrap(async (req, res) => {
  const c = await Comment.findById(req.params.id).populate('post', 'author'); if (!c) throw fail(404, 'Comment not found');
  if (!can(req, c.author) && !can(req, c.post?.author)) throw fail(403, 'Not allowed');
  await c.deleteOne(); res.json({ ok: true });
}));

// ---- Author dashboard ----
r.get('/dashboard', auth, wrap(async (req, res) => {
  const mine = await Post.find({ author: req.user.id }).sort('-createdAt').lean();
  const cm = await Comment.find({ post: { $in: mine.map(p => p._id) } }).populate('author', 'name').populate('post', 'title').sort('-createdAt').lean();
  const per = {}; cm.forEach(c => { per[c.post._id] = (per[c.post._id] || 0) + 1; });
  res.json({ totals: { posts: mine.length, views: mine.reduce((a, p) => a + p.views, 0), comments: cm.length },
    posts: mine.map(p => ({ ...p, comments: per[p._id] || 0 })), recent: cm.slice(0, 8) });
}));
module.exports = r;
