require('dotenv').config();
const express = require('express');
const cors = require('cors');
const routes = require('./api');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api', routes);
app.get('/', (_, res) => res.send('HRMS API running'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`HRMS backend running on http://localhost:${PORT}`));
