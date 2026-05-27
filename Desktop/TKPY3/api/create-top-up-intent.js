// Node.js Express Serverless Handler or Middleware Proxy to create Stripe Payment Intent
// This is lazily initialized with optional chaining to prevent backend crashes when secret key is unset.

const Stripe = require('stripe');

let stripeClient = null;

function getStripeClient() {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
      console.warn("[StripeAPI] STRIPE_SECRET_KEY is undefined. Utilizing simulated Stripe Intent fallback.");
      return null;
    }
    // Lazy load stripe SDK
    stripeClient = new Stripe(key, {
      apiVersion: '2023-10-16'
    });
  }
  return stripeClient;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(455).json({ error: 'Method not allowed' });
  }

  const { amount, userId, description } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Please specify a valid top-up amount' });
  }

  try {
    const stripe = getStripeClient();

    if (!stripe) {
      // Elegant backend fallback for Sandbox simulation
      const mockClientSecret = `pi_mock_${Math.random().toString(36).substr(2, 9)}_secret_${Math.random().toString(36).substr(2, 9)}`;
      return res.status(200).json({
        success: true,
        clientSecret: mockClientSecret,
        simulated: true,
        message: 'Proceeding in sandbox simulation. No live Stripe secret key was detected.'
      });
    }

    console.log(`[StripeAPI] Creating official Stripe PaymentIntent of ${amount} units for ${userId}`);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount), // in cents
      currency: 'kwd',
      metadata: {
        userId: userId,
        type: 'wallet_topup'
      },
      description: description || `TokenPay Wallet checkout top-up of ${amount / 100} KWD`
    });

    return res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      id: paymentIntent.id
    });

  } catch (err) {
    console.error("[StripeAPI] PaymentIntent Creation Error:", err);
    return res.status(500).json({
      error: err.message || 'Payment authentication processing failed on backend gateway.'
    });
  }
};
