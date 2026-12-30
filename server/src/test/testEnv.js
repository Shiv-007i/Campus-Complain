/** Environment for `npm test`: its own database, so tests never touch the demo data (P2-09). */
export const TEST_ENV = {
  NODE_ENV: 'test',
  DATABASE_URL:
    process.env.TEST_DATABASE_URL ??
    'mongodb://localhost:27018/campusfix_test?replicaSet=rs0&directConnection=true',
  JWT_SECRET: 'test-secret-only-used-by-vitest-0123456789',
  UPLOAD_DIR: 'uploads-test',
}
