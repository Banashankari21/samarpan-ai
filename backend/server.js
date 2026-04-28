const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

// Initialize Firebase first
require('./firebase');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Samarpan API is running!', version: '1.0.0' });
});

const needsRouter = require('./routes/needs');
const volunteersRouter = require('./routes/volunteers');
const matchingRouter = require('./routes/matching');
const geminiRouter = require('./routes/gemini');


app.use('/api/needs', needsRouter);
app.use('/api/volunteers', volunteersRouter);
app.use('/api/matching', matchingRouter);
app.use('/api/gemini', geminiRouter);


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
  console.log(`✅ Firebase connected!`);
});