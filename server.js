require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');

const app = express();

// Connect Database
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./src/routes/auth.routes'));
app.use('/api/users', require('./src/routes/user.routes'));
app.use('/api/records', require('./src/routes/record.routes'));
app.use('/api/summary', require('./src/routes/summary.routes'));  // NEW

// Test Route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Finance Dashboard API is running',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      records: '/api/records',
      summary: '/api/summary'
    }
  });
});

const errorHandler = require('./src/middleware/errorHandler');

// ... all your routes ...

// Error handler (must be last)
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});