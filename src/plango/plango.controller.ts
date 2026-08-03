import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { CreatePlanejamentoDto } from './dto/create-plango.dto';
import { PlangoService } from './plango.service';
import { CurrentUser } from '../decorators/current-user.decorator';
import { AuthGuard } from '../auth/auth.guard';

@UseGuards(AuthGuard)
@Controller('api/planejamento')
export class PlangoController {
  constructor(private readonly plannerService: PlangoService) {}

  @Post()
  async criarPlanejamento(
    @Body() dto: CreatePlanejamentoDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.plannerService.processarPlanejamento(dto, user.id);
  }
}
