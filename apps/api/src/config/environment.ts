export function validateEnvironment(env: Record<string, unknown>) {
  for (const key of ['MONGO_URI', 'JWT_SECRET']) {
    if (typeof env[key] !== 'string' || !env[key].trim()) throw new Error(`${key} is required`);
  }
  if (!/^mongodb(?:\+srv)?:\/\//.test(String(env.MONGO_URI)))
    throw new Error('MONGO_URI must be a MongoDB connection URL');
  const port = Number(env.PORT ?? 8000);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error('PORT must be a valid port');
  const clientUrl = String(env.CLIENT_URL || 'http://localhost:5173');
  if (!['http:', 'https:'].includes(new URL(clientUrl).protocol))
    throw new Error('CLIENT_URL must be HTTP(S)');
  return { ...env, PORT: port, CLIENT_URL: clientUrl };
}
