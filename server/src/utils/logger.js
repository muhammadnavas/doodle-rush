/**
 * Structured server-side logger for DoodleRush.
 * Logs to console with timestamp, level, event, and optional metadata.
 * In production, sensitive data (words, player IDs) should not be logged.
 */

const LOG_LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };

const CURRENT_LEVEL =
  process.env.NODE_ENV === 'production' ? LOG_LEVELS.INFO : LOG_LEVELS.DEBUG;

function formatMessage(level, event, message, meta) {
  const ts = new Date().toISOString();
  let metaStr = '';
  if (meta !== undefined && meta !== null) {
    try {
      metaStr = ' ' + JSON.stringify(meta);
    } catch (_err) {
      // Logging must never throw because metadata contains a cycle or BigInt.
      metaStr = ' [unserializable metadata]';
    }
  }
  return `[${ts}] [${level}] [${event}] ${message}${metaStr}`;
}

const logger = {
  debug(event, message, meta) {
    if (CURRENT_LEVEL <= LOG_LEVELS.DEBUG) {
      console.debug(formatMessage('DEBUG', event, message, meta));
    }
  },

  info(event, message, meta) {
    if (CURRENT_LEVEL <= LOG_LEVELS.INFO) {
      console.info(formatMessage('INFO ', event, message, meta));
    }
  },

  warn(event, message, meta) {
    if (CURRENT_LEVEL <= LOG_LEVELS.WARN) {
      console.warn(formatMessage('WARN ', event, message, meta));
    }
  },

  error(event, message, meta) {
    if (CURRENT_LEVEL <= LOG_LEVELS.ERROR) {
      console.error(formatMessage('ERROR', event, message, meta));
      if (meta instanceof Error) {
        console.error(meta.stack);
      }
    }
  },
};

module.exports = logger;
