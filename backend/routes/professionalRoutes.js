const express = require('express');
const {
  createOrUpdateProfile,
  getMyProfile,
  searchProfessionals,
  getProfessionalById,
  toggleAcceptingBookings,
  uploadProfilePhoto,
  uploadCertificates,
} = require('../controllers/professionalController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// public
router.get('/', searchProfessionals);
router.get('/:id', getProfessionalById);

// professional-only
router.post('/profile', protect, authorize('professional'), createOrUpdateProfile);
router.get('/me/profile', protect, authorize('professional'), getMyProfile);
router.patch('/availability', protect, authorize('professional'), toggleAcceptingBookings);
router.post('/photo', protect, authorize('professional', 'user'), upload.single('profilePhoto'), uploadProfilePhoto);
router.post(
  '/certificates',
  protect,
  authorize('professional'),
  upload.array('certificates', 5),
  uploadCertificates
);

module.exports = router;
