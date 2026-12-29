const express = require('express');
const router = express.Router();
const rentalVehicleController = require('../controllers/rentalVehicleController');
const { protect } = require('../middlewares/auth');
const AppError = require('../utils/appError');

const restrictSeller = (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can post rental ads.', 403));
  }
  next();
};

router.get('/', rentalVehicleController.getRentalVehicles);
router.post('/', protect, restrictSeller, rentalVehicleController.createRentalVehicle);

module.exports = router;
