const { Schema, model } = require('mongoose'), ref = n => ({ type: Schema.Types.ObjectId, ref: n });
const User = model('User', new Schema({
  name: { type: String, required: true }, email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true }, role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true }));
const Post = model('Post', new Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 }, content: { type: String, required: true },
  tags: [String], author: ref('User'), views: { type: Number, default: 0 }
}, { timestamps: true }));
const Comment = model('Comment', new Schema({
  post: ref('Post'), author: ref('User'), text: { type: String, required: true, maxlength: 1000 }
}, { timestamps: true }));
module.exports = { User, Post, Comment };
