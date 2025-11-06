// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { ProfessionalsModule } from './professionals/professionals.module';
import { TasksModule } from './tasks/tasks.module';
import { SupabaseModule } from './supabase/supabase.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    // 🔧 Config global
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // 💾 Prisma (substitui TypeORM)
    PrismaModule,
    UsersModule,

    // 📦 Módulos da aplicação
    ProfessionalsModule,
    TasksModule,
    SupabaseModule,
    UsersModule,
    AuthModule,
  ],
})
export class AppModule {}
