import { Controller, Post, Body } from '@nestjs/common';
import { CreatePlanejamentoDto } from './dto/create-plango.dto';
import { PlangoService } from './plango.service';

@Controller('api/planejamento')
export class PlangoController {
  constructor(private readonly plannerService: PlangoService) {}

  @Post()
  async criarPlanejamento(@Body() dto: CreatePlanejamentoDto) {
    return this.plannerService.processarPlanejamento(dto);
  }
}
