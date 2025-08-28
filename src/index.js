const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { createPreference } = require('./mercadoPago');

const app = express();
const PORT = process.env.PORT || 3001;

// Dominios permitidos (separados por coma en CORS_ORIGIN)
const allowed = (process.env.CORS_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({
  origin: function (origin, cb) {
    if (!origin || allowed.length === 0 || allowed.includes(origin)) return cb(null, true);
    return cb(new Error('Not allowed by CORS'));
  }
}));

app.use(express.json({ limit: '1mb' }));

// Health
app.get('/', (_, res) => res.send('OK'));
app.get('/health', (_, res) => res.json({ status: 'healthy' }));

// Crear preferencia (PROD)
app.post('/create-preference', async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'items es requerido y debe ser un array' });
    }
    for (const it of items) {
      if (typeof it.title !== 'string' || typeof it.unit_price !== 'number') {
        return res.status(400).json({ error: 'Cada item debe tener title (string) y unit_price (number)' });
      }
    }

    const initPoint = await createPreference(items);
    return res.json({ initPoint });
  } catch (err) {
    console.error('[create-preference]', err);
    return res.status(500).json({ error: 'Error interno' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
