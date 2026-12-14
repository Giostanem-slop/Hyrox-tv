var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { HttpException, HttpStatus, Injectable, UnauthorizedException, } from '@nestjs/common';
import { createHash, timingSafeEqual } from 'node:crypto';
const digest = (s) => createHash('sha256').update(s).digest();
function decode(value) {
    try {
        return decodeURIComponent(value);
    }
    catch {
        return value;
    }
}
const MAX_FAILURES = 10;
const WINDOW_MS = 60_000;
let PinGuard = class PinGuard {
    failures = new Map();
    canActivate(context) {
        const pin = process.env.REMOTE_PIN ?? '';
        if (!pin)
            return true;
        const request = context.switchToHttp().getRequest();
        const ip = request.ip ?? '';
        const now = Date.now();
        let record = this.failures.get(ip);
        if (record && now - record.since > WINDOW_MS)
            record = undefined;
        if (record && record.count >= MAX_FAILURES) {
            throw new HttpException('Troppi tentativi: riprova tra un minuto', HttpStatus.TOO_MANY_REQUESTS);
        }
        const given = decode(request.header('x-pin') ?? '');
        if (timingSafeEqual(digest(given), digest(pin))) {
            this.failures.delete(ip);
            return true;
        }
        if (given) {
            this.failures.set(ip, { count: (record?.count ?? 0) + 1, since: record?.since ?? now });
        }
        throw new UnauthorizedException('PIN errato o mancante');
    }
};
PinGuard = __decorate([
    Injectable()
], PinGuard);
export { PinGuard };
//# sourceMappingURL=pin.guard.js.map