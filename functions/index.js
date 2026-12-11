const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');

const stripeSecretKey = defineSecret('STRIPE_SECRET_KEY');
const app = express();

app.use(cors({ origin: true }));
app.use(express.json());

app.get('/', (_request, response) => {
  response.status(200).send('Amazon clone payment API is running.');
});

app.post('/payments/create', async (request, response) => {
  try {
    const total = Number(request.query.total);

    if (!Number.isInteger(total) || total < 50) {
      return response.status(400).json({ error: 'Invalid payment amount.' });
    }

    const stripe = new Stripe(stripeSecretKey.value());
    const paymentIntent = await stripe.paymentIntents.create({
      amount: total,
      currency: 'usd',
    });

    return response.status(201).json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error('Payment intent creation failed:', error);
    return response.status(500).json({ error: 'Unable to create payment.' });
  }
});

exports.api = onRequest({ cors: true, secrets: [stripeSecretKey] }, app);
