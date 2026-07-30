import { Test, TestingModule } from '@nestjs/testing';
import { PlangoController } from './plango.controller';
import { PlangoService } from './plango.service';

describe('PlangoController', () => {
  let controller: PlangoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlangoController],
      providers: [PlangoService],
    }).compile();

    controller = module.get<PlangoController>(PlangoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
