import { OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Pool } from 'pg';
export type DbRow = Record<string, unknown>;
export declare class DbService implements OnModuleInit, OnModuleDestroy {
    private readonly logger;
    readonly pool: Pool | null;
    private memory;
    private initPromise;
    constructor();
    onModuleInit(): Promise<void>;
    ensureReady(): Promise<void>;
    private migrate;
    private migrateMemory;
    onModuleDestroy(): Promise<void>;
    query<T extends DbRow = DbRow>(text: string, params?: unknown[]): Promise<{
        rows: T[];
    }>;
    transaction<T>(fn: (q: (text: string, params?: unknown[]) => Promise<{
        rows: DbRow[];
    }>) => Promise<T>): Promise<T>;
}
