const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const { protect, restrictTo, optionalAuth } = require('../middlewares/auth');
const { uploadVehicleImages } = require('../config/cloudinary');

router.get('/', vehicleController.getVehicles);
router.get('/compare', vehicleController.compareVehicles);
router.get('/seller/:sellerId', vehicleController.getSellerVehicles);
router.get('/:id', vehicleController.getVehicle);

router.post('/', protect, restrictTo('seller', 'admin'), uploadVehicleImages, vehicleController.createVehicle);
router.put('/:id', protect, restrictTo('seller', 'admin'), uploadVehicleImages, vehicleController.updateVehicle);
router.delete('/:id', protect, vehicleController.deleteVehicle);
router.patch('/:id/status', protect, restrictTo('seller', 'admin'), vehicleController.updateStatus);
router.patch('/:id/remove-image', protect, vehicleController.removeImage);

module.exports = router;
