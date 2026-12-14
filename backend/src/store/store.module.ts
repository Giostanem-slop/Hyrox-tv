import { Global, Module } from '@nestjs/common';
import { DbService } from './db.service.js';
import { StoreService } from './store.service.js';

@Global()
@Module({ providers: [DbService, StoreService], exports: [StoreService, DbService] })
export class StoreModule {}
