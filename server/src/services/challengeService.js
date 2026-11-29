// Challenge service — all business rules for 1-vs-1 challenges.
// No Express, no req/res. Throws ApiError for HTTP mapping.
// State machine: PENDING → ACCEPTED → COMPLETED (or DECLINED from PENDING).
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

const PUBLIC_USER_FIELDS = { id: true, username: true };

const CHALLENGE_INCLUDE = {
  challenger: { select: PUBLIC_USER_FIELDS },
  opponent:   { select: PUBLIC_USER_FIELDS },
};

// --- Create ---
const createChallenge = async ({ challengerId, opponentUsername }) => {
  if (!opponentUsername) {
    throw new ApiError(400, 'opponentUsername is required');
  }

  const opponent = await prisma.user.findUnique({
    where: { username: opponentUsername },
    select: PUBLIC_USER_FIELDS,
  });

  if (!opponent) {
    throw new ApiError(404, 'Opponent not found');
  }
  if (opponent.id === challengerId) {
    throw new ApiError(400, 'You cannot challenge yourself');
  }

  // Optional guard: prevent duplicate pending challenge to the same opponent
  const existing = await prisma.challenge.findFirst({
    where: {
      challengerId,
      opponentId: opponent.id,
      status: 'PENDING',
    },
  });
  if (existing) {
    throw new ApiError(409, 'You already have a pending challenge with this opponent');
  }

  return prisma.challenge.create({
    data: {
      challengerId,
      opponentId: opponent.id,
      status: 'PENDING',
    },
    include: CHALLENGE_INCLUDE,
  });
};

// --- List (everything involving me) ---
const listMyChallenges = async (userId) => {
  return prisma.challenge.findMany({
    where: {
      OR: [{ challengerId: userId }, { opponentId: userId }],
    },
    include: CHALLENGE_INCLUDE,
    orderBy: { createdAt: 'desc' },
  });
};

// --- Fetch one with ownership check ---
const getChallengeForUser = async (id, userId) => {
  const challenge = await prisma.challenge.findUnique({
    where: { id },
    include: CHALLENGE_INCLUDE,
  });
  if (!challenge) throw new ApiError(404, 'Challenge not found');

  const isParticipant =
    challenge.challengerId === userId || challenge.opponentId === userId;
  if (!isParticipant) {
    throw new ApiError(403, 'You are not part of this challenge');
  }

  return challenge;
};

// --- Accept ---
const acceptChallenge = async ({ id, userId }) => {
  const challenge = await getChallengeForUser(id, userId);

  if (challenge.opponentId !== userId) {
    throw new ApiError(403, 'Only the opponent can accept');
  }
  if (challenge.status !== 'PENDING') {
    throw new ApiError(400, `Challenge is ${challenge.status}, not PENDING`);
  }

  return prisma.challenge.update({
    where: { id },
    data: { status: 'ACCEPTED' },
    include: CHALLENGE_INCLUDE,
  });
};

// --- Decline ---
const declineChallenge = async ({ id, userId }) => {
  const challenge = await getChallengeForUser(id, userId);

  if (challenge.opponentId !== userId) {
    throw new ApiError(403, 'Only the opponent can decline');
  }
  if (challenge.status !== 'PENDING') {
    throw new ApiError(400, `Challenge is ${challenge.status}, not PENDING`);
  }

  return prisma.challenge.update({
    where: { id },
    data: { status: 'DECLINED' },
    include: CHALLENGE_INCLUDE,
  });
};

// --- Submit score ---
// Each participant submits once. When both have submitted, status → COMPLETED.
const submitChallengeScore = async ({ id, userId, score }) => {
  if (typeof score !== 'number' || score < 0) {
    throw new ApiError(400, 'Score must be a non-negative number');
  }

  const challenge = await getChallengeForUser(id, userId);

  if (challenge.status !== 'ACCEPTED') {
    throw new ApiError(400, 'Challenge must be ACCEPTED before submitting scores');
  }

  const isChallenger = challenge.challengerId === userId;
  const isOpponent   = challenge.opponentId   === userId;

  // Prevent double-submission
  if (isChallenger && challenge.challengerScore != null) {
    throw new ApiError(409, 'You have already submitted a score');
  }
  if (isOpponent && challenge.opponentScore != null) {
    throw new ApiError(409, 'You have already submitted a score');
  }

  const data = isChallenger ? { challengerScore: score } : { opponentScore: score };

  const nextChallengerScore =
    isChallenger ? score : challenge.challengerScore;
  const nextOpponentScore =
    isOpponent ? score : challenge.opponentScore;

  if (nextChallengerScore != null && nextOpponentScore != null) {
    data.status = 'COMPLETED';
  }

  return prisma.challenge.update({
    where: { id },
    data,
    include: CHALLENGE_INCLUDE,
  });
};

module.exports = {
  createChallenge,
  listMyChallenges,
  getChallengeForUser,
  acceptChallenge,
  declineChallenge,
  submitChallengeScore,
};