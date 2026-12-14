type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const configured = (process.env.LOG_LEVEL ?? 'info').toLowerCase() as LogLevel;
const minRank = LEVEL_RANK[configured] ?? LEVEL_RANK.info;

function ts() {
  return new Date().toISOString();
}

function write(level: LogLevel, scope: string, message: string, meta?: unknown) {
  if (LEVEL_RANK[level] < minRank) return;
  const prefix = `${ts()} [${level.toUpperCase()}] [${scope}] ${message}`;
  if (meta === undefined) {
    // eslint-disable-next-line no-console
    console[level === 'debug' ? 'log' : level](prefix);
    return;
  }
  // eslint-disable-next-line no-console
  console[level === 'debug' ? 'log' : level](prefix, meta);
}

export const logger = {
  debug: (scope: string, message: string, meta?: unknown) => write('debug', scope, message, meta),
  info: (scope: string, message: string, meta?: unknown) => write('info', scope, message, meta),
  warn: (scope: string, message: string, meta?: unknown) => write('warn', scope, message, meta),
  error: (scope: string, message: string, meta?: unknown) => write('error', scope, message, meta),
};
