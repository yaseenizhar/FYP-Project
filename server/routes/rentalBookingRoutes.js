const express = require('express');
const router = express.Router();
const rentalBookingController = require('../controllers/rentalBookingController');

router.post('/', rentalBookingController.createRentalBooking);
router.delete('/:id', rentalBookingController.deleteRentalBooking);

module.exports = router;
