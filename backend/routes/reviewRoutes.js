const express = require('express');
const { createReview, getReviewsForProfessional } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('user'), createReview);
router.get('/professional/:professionalId', getReviewsForProfessional);

module.exports = router;
