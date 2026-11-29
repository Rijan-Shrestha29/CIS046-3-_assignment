const express = require('express');
const {
  createChallenge,
  listMyChallenges,
  acceptChallenge,
  declineChallenge,
  submitChallengeScore,
} = require('../controllers/challengeController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Every challenge endpoint requires an authenticated user
router.use(protect);

router.post('/', createChallenge);
router.get('/', listMyChallenges);
router.patch('/:id/accept', acceptChallenge);
router.patch('/:id/decline', declineChallenge);
router.patch('/:id/score', submitChallengeScore);

module.exports = router;