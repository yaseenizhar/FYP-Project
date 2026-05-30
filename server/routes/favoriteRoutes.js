const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favoriteController');
const { protect } = require('../middlewares/auth');

router.use(protect);

router.post('/:vehicleId', favoriteController.toggleFavorite);
router.get('/', favoriteController.getFavorites);
router.get('/:vehicleId/check', favoriteController.checkFavorite);

module.exports = router;
