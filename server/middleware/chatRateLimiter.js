const messageRequests = new Map();

export const chatRateLimiter = (req, res, next) => {
  const userId = req.user._id.toString();
  const now = Date.now();
  const windowMs = 10 * 1000;
  const maxMessages = 5;

  const userRequests = messageRequests.get(userId) || [];

  const recentRequests = userRequests.filter(
    (timestamp) => now - timestamp < windowMs
  );

  if (recentRequests.length >= maxMessages) {
    return res.status(429).json({
      message: 'Too many messages. Please wait before sending again.',
    });
  }

  recentRequests.push(now);
  messageRequests.set(userId, recentRequests);

  next();
};