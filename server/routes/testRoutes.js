const express = require('express');
const router = express.Router();
const { send_whatsapp_message } = require('../utils/whatsapp');
const { formatWhatsAppPhone } = require('../utils/phone');

router.get('/test-whatsapp', async (req, res) => {
  try {
    const sampleTo = formatWhatsAppPhone(req.query.to || '03001234567');
    const sampleMessage = req.query.message || 'Hello, this is a test WhatsApp message from AutoMarket.';

    const result = await send_whatsapp_message(sampleTo, sampleMessage);
    res.status(200).json({ status: 'success', to: sampleTo, message: sampleMessage, result });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      message: err.response?.data?.error?.message || err.message || 'Failed to send WhatsApp message',
      details: err.response?.data || null,
    });
  }
});

module.exports = router;
