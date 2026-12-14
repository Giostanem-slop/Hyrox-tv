import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configure } from './setup.js';
const app = await NestFactory.create(AppModule, { forceCloseConnections: true });
configure(app);
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? 3000);
//# sourceMappingURL=main.js.map