import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { PlangoService } from './plango.service';
import { CondicaoPagamento } from './dto/wish-list-item.dto';
import { CreatePlanejamentoDto } from './dto/create-plango.dto';

describe('PlangoService - calcularCronograma', () => {
  let service: PlangoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlangoService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const values: Record<string, string> = {
                SUPABASE_URL: 'https://test.supabase.co',
                SUPABASE_KEY: 'test-key',
              };
              return values[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<PlangoService>(PlangoService);
  });

  const calcular = (dto: CreatePlanejamentoDto) =>
    (service as any).calcularCronograma(dto);

  it('compra item à vista sem desconto quando há saldo suficiente no mês 1', () => {
    const dto: CreatePlanejamentoDto = {
      renda_mensal: 5000,
      gastos_fixos: 2000,
      faturas_cartao_previstas: [0],
      wishlist: [
        {
          descricao: 'Notebook',
          valor: 2500,
          condicao_pagamento: CondicaoPagamento.AVISTA,
        },
      ],
    };

    const resultado = calcular(dto);
    const compra = resultado.cronograma[0].compras[0];

    expect(resultado.diagnostico.itensNaoPlanejados).toHaveLength(0);
    expect(compra.metodoRecomendado).toBe('À vista');
    expect(compra.valorPago).toBe(2500);
  });

  it('aplica o desconto à vista corretamente no valor pago', () => {
    const dto: CreatePlanejamentoDto = {
      renda_mensal: 5000,
      gastos_fixos: 1000,
      faturas_cartao_previstas: [0],
      wishlist: [
        {
          descricao: 'Geladeira',
          valor: 4000,
          desconto_avista_percentual: 10,
          condicao_pagamento: CondicaoPagamento.AVISTA,
        },
      ],
    };

    const resultado = calcular(dto);
    const compra = resultado.cronograma[0].compras[0];

    expect(compra.valorPago).toBeCloseTo(3600);
    expect(compra.metodoRecomendado).toContain('10%');
  });

  it('parcela um item quando o valor à vista não cabe no saldo do mês', () => {
    const dto: CreatePlanejamentoDto = {
      renda_mensal: 3000,
      gastos_fixos: 2500,
      faturas_cartao_previstas: [0, 0, 0, 0, 0, 0],
      wishlist: [
        {
          descricao: 'Celular',
          valor: 1200,
          condicao_pagamento: CondicaoPagamento.PARCELADO,
        },
      ],
    };

    const resultado = calcular(dto);
    const compra = resultado.cronograma.flatMap((m: any) => m.compras)[0];

    expect(compra).toBeDefined();
    expect(compra.metodoRecomendado).toMatch(/Parcelado|único/);
    expect(resultado.diagnostico.itensNaoPlanejados).toHaveLength(0);
  });

  it('mantém o item em itensNaoPlanejados quando a renda não cobre os gastos fixos', () => {
    const dto: CreatePlanejamentoDto = {
      renda_mensal: 1000,
      gastos_fixos: 1500,
      faturas_cartao_previstas: [0],
      wishlist: [
        {
          descricao: 'TV',
          valor: 2000,
          condicao_pagamento: CondicaoPagamento.PARCELADO,
        },
      ],
    };

    const resultado = calcular(dto);

    expect(resultado.diagnostico.itensNaoPlanejados).toContain('TV');
  });

  it('respeita a ordem da wishlist ao competir pelo mesmo saldo acumulado', () => {
    const dto: CreatePlanejamentoDto = {
      renda_mensal: 5000,
      gastos_fixos: 1000,
      faturas_cartao_previstas: [0],
      wishlist: [
        {
          descricao: 'Item A',
          valor: 3000,
          condicao_pagamento: CondicaoPagamento.AVISTA,
        },
        {
          descricao: 'Item B',
          valor: 3000,
          condicao_pagamento: CondicaoPagamento.AVISTA,
        },
      ],
    };

    const resultado = calcular(dto);
    const comprasMes1 = resultado.cronograma[0].compras.map((c: any) => c.item);
    const comprasMes2 = resultado.cronograma[1].compras.map((c: any) => c.item);

    expect(comprasMes1).toContain('Item A');
    expect(comprasMes1).not.toContain('Item B');
    expect(comprasMes2).toContain('Item B');
  });

  it('calcula corretamente a sobra mensal inicial no diagnóstico', () => {
    const dto: CreatePlanejamentoDto = {
      renda_mensal: 6000,
      gastos_fixos: 3500,
      faturas_cartao_previstas: [500],
      wishlist: [],
    };

    const resultado = calcular(dto);

    expect(resultado.diagnostico.sobraMensalInicial).toBe(2000);
    expect(resultado.diagnostico.totalWishlist).toBe(0);
  });
});
