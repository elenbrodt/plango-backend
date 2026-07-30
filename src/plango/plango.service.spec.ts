import { Test, TestingModule } from '@nestjs/testing';
import { PlangoService } from './plango.service';

describe('PlangoService', () => {
  let service: PlangoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PlangoService],
    }).compile();

    service = module.get<PlangoService>(PlangoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
