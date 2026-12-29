const express = require('express');
const router = express.Router();
const rentalBookingController = require('../controllers/rentalBookingController');
const { protect } = require('../middlewares/auth');
const AppError = require('../utils/appError');

const restrictBuyer = (req, res, next) => {
  if (req.user?.role !== 'buyer') {
    return next(new AppError('Only buyer accounts are allowed to book rental cars.', 403));
  }
  next();
};

router.post('/', protect, restrictBuyer, rentalBookingController.createRentalBooking);
router.delete('/:id', rentalBookingController.deleteRentalBooking);

module.exports = router;
