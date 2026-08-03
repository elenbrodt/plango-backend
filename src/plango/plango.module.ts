import { Module } from '@nestjs/common';
import { PlangoController } from './plango.controller';
import { PlangoService } from './plango.service';
import { AuthService } from '../auth/auth.service';

@Module({
  controllers: [PlangoController],
  providers: [PlangoService, AuthService],
})
export class PlangoModule {}
