import { ValidationPipe } from '@nestjs/common';
export function configure(app) {
    app.setGlobalPrefix('api');
    app.set('trust proxy', 1);
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
}
//# sourceMappingURL=setup.js.map