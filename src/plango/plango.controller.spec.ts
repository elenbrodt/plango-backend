import { Test, TestingModule } from '@nestjs/testing';
import { PlangoController } from './plango.controller';
import { PlangoService } from './plango.service';
import { AuthGuard } from '../auth/auth.guard';
import { CreatePlanejamentoDto } from './dto/create-plango.dto';

describe('PlangoController', () => {
  let controller: PlangoController;
  let service: PlangoService;

  const mockRespostaPlanejamento = {
    cenarioId: '7c8ab501-c894-42dc-8ef9-82f6f6213dac',
    diagnostico: {
      sobraMensalInicial: -100,
      totalWishlist: 0,
      mesesParaConclusao:
        'Não foi possível concluir a lista em 12 meses com a renda informada',
      itensNaoPlanejados: ['string'],
    },
    cronograma: [
      {
        mes: 'Mês 1',
        sobraMensal: -100,
        saldoAcumuladoFinal: -100,
        compras: [],
      },
      {
        mes: 'Mês 2',
        sobraMensal: 0,
        saldoAcumuladoFinal: -100,
        compras: [],
      },
    ],
  };

  const mockPlangoService = {
    processarPlanejamento: jest
      .fn()
      .mockResolvedValue(mockRespostaPlanejamento),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlangoController],
      providers: [
        {
          provide: PlangoService,
          useValue: mockPlangoService,
        },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<PlangoController>(PlangoController);
    service = module.get<PlangoService>(PlangoService);
  });

  it('deve estar definido', () => {
    expect(controller).toBeDefined();
  });

  describe('criarPlanejamento', () => {
    it('deve chamar o serviço com o DTO e userId corretos e retornar a projeção financeira', async () => {
      const mockDto: CreatePlanejamentoDto = {
        renda: 1000,
        gastos_fixos: 1100,
        gastos_previstos: 0,
        wishlist: [],
      } as any;

      const mockUser = { id: 'usr-123-uuid' };

      const resultado = await controller.criarPlanejamento(mockDto, mockUser);

      expect(service.processarPlanejamento).toHaveBeenCalledWith(
        mockDto,
        mockUser.id,
      );
      expect(resultado).toEqual(mockRespostaPlanejamento);
      expect(resultado.cenarioId).toBe('7c8ab501-c894-42dc-8ef9-82f6f6213dac');
      expect(resultado.cronograma).toHaveLength(2);
    });
  });
});
