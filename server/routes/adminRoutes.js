const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middlewares/auth');

router.use(protect, restrictTo('admin'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.getUsers);
router.patch('/users/:id/ban', adminController.banUser);
router.get('/vehicles', adminController.getVehicles);
router.delete('/vehicles/:id', adminController.deleteVehicle);

module.exports = router;
