const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect, restrictTo('seller', 'admin'));

router.get('/stats', dashboardController.getStats);
router.get('/vehicles', dashboardController.getMyVehicles);

module.exports = router;
