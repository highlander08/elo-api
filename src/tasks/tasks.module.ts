import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SupabaseModule } from 'src/supabase/supabase.module';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { PrismaService } from 'src/prisma/prisma.service';

@Module({
   imports: [ SupabaseModule, ConfigModule], // MÓDULO → imports,
  controllers: [TasksController],
  providers: [TasksService, PrismaService],
})
export class TasksModule {}
