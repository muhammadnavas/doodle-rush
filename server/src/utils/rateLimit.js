/**
 * Small in-memory per-socket rate limiter for Socket.IO event handlers.
 * Each socket owns its own buckets, so no global timer or cleanup job is needed.
 */

function allowEvent(socket, key, limit, windowMs) {
  if (!socket.data) socket.data = {};
  if (!socket.data.rateLimitBuckets) socket.data.rateLimitBuckets = {};

  const now = Date.now();
  let bucket = socket.data.rateLimitBuckets[key];

  if (!bucket || now - bucket.startedAt >= windowMs) {
    bucket = { startedAt: now, count: 0, notified: false };
    socket.data.rateLimitBuckets[key] = bucket;
  }

  bucket.count += 1;
  if (bucket.count <= limit) return true;

  // Avoid emitting an error for every dropped packet during a flood.
  if (!bucket.notified) {
    bucket.notified = true;
    socket.emit('error', { message: 'Too many requests. Please slow down.' });
  }
  return false;
}

module.exports = { allowEvent };
