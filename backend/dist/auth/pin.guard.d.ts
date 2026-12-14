import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class PinGuard implements CanActivate {
    private readonly failures;
    canActivate(context: ExecutionContext): boolean;
}
