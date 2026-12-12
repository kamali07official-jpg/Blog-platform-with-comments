require('dotenv').config();
const express = require('express'), cors = require('cors'), mongoose = require('mongoose'), path = require('path');
const app = express();
app.use(cors(), express.json());
app.use('/api', require('./src/routes'));
app.use(express.static(path.join(__dirname, 'public')));
app.use((err, req, res, next) => res.status(err.status || (err.name === 'CastError' ? 404 : 500)).json({ message: err.status ? err.message : 'Something went wrong' }));
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blog_platform')
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('Running on http://localhost:' + (process.env.PORT || 5000))))
  .catch(e => { console.error('DB connection failed:', e.message); process.exit(1); });
