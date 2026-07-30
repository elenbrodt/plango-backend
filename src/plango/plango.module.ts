import { Module } from '@nestjs/common';
import { PlangoController } from './plango.controller';
import { PlangoService } from './plango.service';

@Module({
  controllers: [PlangoController],
  providers: [PlangoService],
})
export class PlangoModule {}
