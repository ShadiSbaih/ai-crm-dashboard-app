import { Controller, Get, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AiModule } from './ai/ai.module.js';
import { AnalyticsModule } from './analytics/analytics.module.js';
import { AuthModule } from './auth/auth.module.js';
import { Public } from './auth/current-user.js';
import { validateEnvironment } from './config/environment.js';
import { ContactModule } from './contacts/contact.module.js';
import { LeadModule } from './leads/lead.module.js';
import { NoteModule } from './notes/note.module.js';
import { TaskModule } from './tasks/task.module.js';
@Controller('health')
class HealthController {
  @Public() @Get() health() {
    return { data: { status: 'ok', service: 'TTP CRM API' } };
  }
}
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGO_URI'),
        serverSelectionTimeoutMS: 10000,
      }),
    }),
    AuthModule,
    LeadModule,
    ContactModule,
    TaskModule,
    NoteModule,
    AnalyticsModule,
    AiModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
