// Runs before every test file (vite.config.js → test.setupFiles).
// Pin the process timezone so date tests give the same result on every machine.
// App code always formats times in Asia/Kolkata explicitly (README §5.3).
vi.stubEnv('TZ', 'UTC')
