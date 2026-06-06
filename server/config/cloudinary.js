const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

const vehicleStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../public/uploads/vehicles')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `vehicle_${crypto.randomBytes(12).toString('hex')}${ext}`);
  },
});

const avatarStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../public/uploads/avatars')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `avatar_${crypto.randomBytes(12).toString('hex')}${ext}`);
  },
});

const imageFilter = (req, file, cb) => {
  if (/^image\/(jpeg|jpg|png|webp)$/.test(file.mimetype)) cb(null, true);
  else cb(new Error('Only JPG, PNG, and WebP images are allowed'), false);
};

const uploadVehicleImages = multer({
  storage: vehicleStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
}).array('images', 10);

const uploadAvatar = multer({
  storage: avatarStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
}).single('avatar');

// Stub — keeps vehicleController import working; local files deleted with fs.unlink instead
const cloudinary = {
  uploader: { destroy: async () => {} },
};

module.exports = { cloudinary, uploadVehicleImages, uploadAvatar };
