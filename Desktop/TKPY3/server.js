const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

app.post('/api/create-top-up-intent', (req, res) => {
  res.json({ 
    clientSecret: 'pi_sim_' + Math.random().toString(36).substr(2, 10)
  });
});

// Basic root health endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'TokenPay Stripe Mock Server',
    status: 'running',
    endpoints: [
      'GET  /api/health',
      'POST /api/create-top-up-intent'
    ]
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
