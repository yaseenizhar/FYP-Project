const express = require('express');
const router = express.Router();
const rentalController = require('../controllers/rentalController');
const { protect } = require('../middlewares/auth');
const AppError = require('../utils/appError');
const { uploadVehicleImages } = require('../config/cloudinary');

const restrictSeller = (req, res, next) => {
  if (!req.user || req.user.role !== 'seller') {
    return next(new AppError('Only seller accounts can manage rental ads.', 403));
  }
  next();
};

const uploadRentalImages = (req, res, next) =>
  uploadVehicleImages(req, res, (err) => {
    if (err) return next(new AppError(err.message || 'Image upload failed.', 400));
    next();
  });

router.get('/', rentalController.getRentals);
router.get('/my-listings', protect, restrictSeller, rentalController.getMyRentals);
router.get('/seller-booking-alerts', protect, restrictSeller, rentalController.getSellerBookingAlerts);
router.get('/notifications', protect, restrictSeller, rentalController.getSellerNotifications);
router.patch('/notifications/read-all', protect, restrictSeller, rentalController.markAllSellerNotificationsRead);
router.patch('/notifications/:id/read', protect, restrictSeller, rentalController.markSellerNotificationRead);
router.post('/', protect, restrictSeller, uploadRentalImages, rentalController.createRental);
router.patch('/:id/status', protect, restrictSeller, rentalController.updateRentalStatus);
router.patch('/:id/complete-trip', protect, restrictSeller, rentalController.completeRentalTrip);
router
  .route('/:id')
  .put(protect, restrictSeller, uploadRentalImages, rentalController.updateRental)
  .patch(protect, restrictSeller, uploadRentalImages, rentalController.updateRental)
  .delete(protect, restrictSeller, rentalController.deleteRental);

module.exports = router;
