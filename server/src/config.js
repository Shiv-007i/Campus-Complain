/** Settings read from server/.env (see .env.example). One place, so nothing else reads process.env. */
const toInt = (value, fallback) => Number.parseInt(value ?? '', 10) || fallback

export const config = {
  port: toInt(process.env.PORT, 4000),
  // The only website allowed to call the API with cookies (CORS).
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET ?? '',
  uploadDir: process.env.UPLOAD_DIR ?? 'uploads',
  // Set on the hosted site only: cloudinary://<key>:<secret>@<cloud name>.
  cloudinaryUrl: process.env.CLOUDINARY_URL ?? '',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
}
