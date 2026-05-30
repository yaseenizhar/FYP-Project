const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect, restrictTo } = require('../middlewares/auth');

router.get('/:sellerId', reviewController.getSellerReviews);
router.get('/:sellerId/mine', protect, reviewController.getMyReview);
router.post('/:sellerId', protect, restrictTo('buyer', 'admin'), reviewController.createReview);
router.delete('/:id/delete', protect, reviewController.deleteReview);

module.exports = router;
