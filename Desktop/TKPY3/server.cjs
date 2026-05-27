// server.cjs - CommonJS version
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Create top-up intent endpoint
app.post('/api/create-top-up-intent', (req, res) => {
  console.log('Received top-up request:', req.body);
  
  const { amount, userId } = req.body;
  
  res.json({
    success: true,
    clientSecret: `pi_sim_${Math.random().toString(36).substring(2, 15)}`,
    paymentIntentId: `intent_${Date.now()}`,
    amount: amount,
    userId: userId
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`✅ Stripe mock server running on http://localhost:${PORT}`);
  console.log(`   POST /api/create-top-up-intent`);
  console.log(`   GET  /api/health`);
});