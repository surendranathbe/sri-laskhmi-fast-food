const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const crypto = require('crypto');
const Razorpay = require('razorpay');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize Razorpay
const razorpayKeyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_kS9Y1qVfK1zG2M';
const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET || 'testsecret';

const razorpay = new Razorpay({
  key_id: razorpayKeyId,
  key_secret: razorpayKeySecret,
});

// Create Razorpay Order
app.post('/api/payment/order', async (req, res) => {
  try {
    const { amount, currency } = req.body;
    
    // Amount is passed in Rupees; convert to Paise for Razorpay
    const options = {
      amount: Math.round(parseFloat(amount) * 100), 
      currency: currency || 'INR',
      receipt: `order_rcpt_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);
    res.status(200).json({
      success: true,
      key_id: razorpayKeyId,
      ...order
    });
  } catch (error) {
    console.error('Error creating Razorpay order:', error);
    const errMsg = error.description || (error.error && error.error.description) || error.message || 'Unknown error';
    res.status(500).json({ success: false, error: errMsg });
  }
});

// Verify signature securely
app.post('/api/payment/verify', async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    const text = razorpay_order_id + '|' + razorpay_payment_id;
    const generated_signature = crypto
      .createHmac('sha256', razorpayKeySecret)
      .update(text)
      .digest('hex');

    if (generated_signature === razorpay_signature) {
      res.status(200).json({ success: true, message: 'Payment verified successfully.' });
    } else {
      res.status(400).json({ success: false, message: 'Signature verification failed.' });
    }
  } catch (error) {
    console.error('Error verifying payment signature:', error);
    const errMsg = error.description || (error.error && error.error.description) || error.message || 'Unknown error';
    res.status(500).json({ success: false, error: errMsg });
  }
});

app.listen(PORT, () => {
  console.log(`Payment server running on port ${PORT}`);
});
