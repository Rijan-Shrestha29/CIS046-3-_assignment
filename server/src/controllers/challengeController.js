// Challenge controller — HTTP boundary only.
// Delegates to challengeService; maps req/res to service args.
const challengeService = require('../services/challengeService');

// POST /api/challenges  { opponentUsername }
const createChallenge = async (req, res, next) => {
  try {
    const challenge = await challengeService.createChallenge({
      challengerId: req.user.id,
      opponentUsername: req.body.opponentUsername,
    });
    res.status(201).json({ challenge });
  } catch (err) {
    next(err);
  }
};

// GET /api/challenges
const listMyChallenges = async (req, res, next) => {
  try {
    const challenges = await challengeService.listMyChallenges(req.user.id);
    res.json({ challenges });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/challenges/:id/accept
const acceptChallenge = async (req, res, next) => {
  try {
    const challenge = await challengeService.acceptChallenge({
      id: parseInt(req.params.id, 10),
      userId: req.user.id,
    });
    res.json({ challenge });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/challenges/:id/decline
const declineChallenge = async (req, res, next) => {
  try {
    const challenge = await challengeService.declineChallenge({
      id: parseInt(req.params.id, 10),
      userId: req.user.id,
    });
    res.json({ challenge });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/challenges/:id/score  { score }
const submitChallengeScore = async (req, res, next) => {
  try {
    const challenge = await challengeService.submitChallengeScore({
      id: parseInt(req.params.id, 10),
      userId: req.user.id,
      score: req.body.score,
    });
    res.json({ challenge });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createChallenge,
  listMyChallenges,
  acceptChallenge,
  declineChallenge,
  submitChallengeScore,
};