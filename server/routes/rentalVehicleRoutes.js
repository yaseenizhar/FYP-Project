const express = require('express');
const router = express.Router();
const rentalVehicleController = require('../controllers/rentalVehicleController');

router.get('/', rentalVehicleController.getRentalVehicles);

module.exports = router;
