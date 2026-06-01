const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const equipmentRoutes = require('./routes/equipmentRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.get('/', (_req, res) => {
  res.json({ message: 'AgriRent backend is running.' });
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/auth', authRoutes);
app.use('/equipment', equipmentRoutes);
app.use('/booking', bookingRoutes);
app.use('/admin', adminRoutes);

app.use('/', authRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
