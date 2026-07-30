import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PlangoModule } from './plango/plango.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PlangoModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
