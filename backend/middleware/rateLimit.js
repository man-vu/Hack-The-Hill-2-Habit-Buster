// Simple in-memory rate limiter (no external dependencies needed)
const rateLimitStore = new Map();

function rateLimit({ windowMs = 60000, max = 10, message = "Too many requests" } = {}) {
    return (req, res, next) => {
        const key = req.user ? req.user.email : req.ip;
        const now = Date.now();

        if (!rateLimitStore.has(key)) {
            rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
            return next();
        }

        const entry = rateLimitStore.get(key);

        if (now > entry.resetTime) {
            rateLimitStore.set(key, { count: 1, resetTime: now + windowMs });
            return next();
        }

        entry.count++;

        if (entry.count > max) {
            return res.status(429).json({ message });
        }

        next();
    };
}

// Cleanup stale entries every 5 minutes
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of rateLimitStore) {
        if (now > entry.resetTime) {
            rateLimitStore.delete(key);
        }
    }
}, 5 * 60 * 1000);

module.exports = { rateLimit };
