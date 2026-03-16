const express  = require('express');
const cors     = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads')); // serve uploaded files

app.use('/api/auth',  require('./routes/auth'));
app.use('/api/cases', require('./routes/cases'));

app.get('/', (_, res) => res.json({ status: 'NeoConnect API running ✅' }));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`🚀 Server on port ${process.env.PORT || 5000}`)
    );
  })
  .catch(err => { console.error('DB error:', err.message); process.exit(1); });
