const express = require('express');
const router = express.Router();
const rentalBookingController = require('../controllers/rentalBookingController');

router.post('/', rentalBookingController.createRentalBooking);

module.exports = router;
