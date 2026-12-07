import { createApp } from './app';
import { configureCloudinary } from './config/cloudinary';
import { connectDatabase } from './config/db';
import { env } from './config/env';
import { getOrCreateSettings } from './services/settings.service';

async function bootstrap() {
  try {
    await connectDatabase();
    configureCloudinary();
    await getOrCreateSettings();

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`[RANIVE API] Running in ${env.nodeEnv} mode on port ${env.port}`);
    });
  } catch (err) {
    console.error('[RANIVE API] Failed to start server:', err);
    process.exit(1);
  }
}

bootstrap();
