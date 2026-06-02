// Centralized logger — ใช้ทุกที่ในแอป
function ts() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function write(level, fn, msg, ctx) {
  const line = `[${ts()}] [${level}] [${fn}] ${msg}`;
  const args = ctx ? [line, ctx] : [line];
  if (level === 'ERROR') console.error(...args);
  else if (level === 'WARN') console.warn(...args);
  else console.log(...args);
}

export const log = {
  info: (fn, msg, ctx) => write('INFO', fn, msg, ctx),
  warn: (fn, msg, ctx) => write('WARN', fn, msg, ctx),
  error: (fn, msg, ctx) => write('ERROR', fn, msg, ctx),
  trace: (fn, msg, ctx) => write('TRACE', fn, msg, ctx),
};
