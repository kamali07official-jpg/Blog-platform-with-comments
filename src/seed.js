require('dotenv').config();
const mongoose = require('mongoose'), bcrypt = require('bcryptjs');
const { User, Post, Comment } = require('./models');
(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blog_platform');
  await Promise.all([User.deleteMany({}), Post.deleteMany({}), Comment.deleteMany({})]);
  const pw = await bcrypt.hash('Demo@123', 10);
  const [a, b] = await User.create([{ name: 'Demo Author', email: 'author@demo.com', password: pw }, { name: 'Demo Reader', email: 'reader@demo.com', password: pw }]);
  const p = await Post.create([
    { title: 'Getting started with Node.js and Express', content: 'Express keeps the server small and readable.\n\nIn this post we build a tiny REST API step by step.', tags: ['nodejs', 'backend'], author: a._id, views: 24 },
    { title: 'Why MongoDB fits content apps', content: 'Documents map naturally to blog posts.\n\nFlexible schemas make it easy to evolve features like tags.', tags: ['mongodb', 'database'], author: a._id, views: 12 }]);
  await Comment.create([{ post: p[0]._id, author: b._id, text: 'Clear and beginner friendly, thanks!' }, { post: p[1]._id, author: b._id, text: 'Great explanation of document models.' }]);
  console.log('Seeded. Login: author@demo.com / Demo@123'); process.exit();
})();
