import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (s: string) => createHash('sha256').update(s).digest();
function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
const MAX_FAILURES = 10;
const WINDOW_MS = 60_000;

/** Protegge telecomando e rubrica dagli altri dispositivi sul Wi-Fi della palestra. */
@Injectable()
export class PinGuard implements CanActivate {
  private readonly failures = new Map<string, { count: number; since: number }>();

  canActivate(context: ExecutionContext): boolean {
    const pin = process.env.REMOTE_PIN ?? '';
    if (!pin) return true;

    const request = context.switchToHttp().getRequest<Request>();
    const ip = request.ip ?? '';
    const now = Date.now();
    let record = this.failures.get(ip);
    if (record && now - record.since > WINDOW_MS) record = undefined;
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
}
