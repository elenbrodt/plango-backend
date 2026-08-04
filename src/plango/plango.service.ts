import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CreatePlanejamentoDto } from './dto/create-plango.dto';
import { CondicaoPagamento, WishlistItemDto } from './dto/wish-list-item.dto';

const HORIZON_MESES = 12;
const MAX_PARCELAS = 12;

interface CompraPlanejada {
  item: string;
  valorOriginal: number;
  valorPago: number;
  metodoRecomendado: string;
  justificativa: string;
}

export interface MesCronograma {
  mes: string;
  sobraMensal: number;
  saldoAcumuladoFinal: number;
  compras: CompraPlanejada[];
}

interface ItemPendente extends WishlistItemDto {
  id: string;
}

@Injectable()
export class PlangoService {
  private supabase: SupabaseClient;

  constructor(private configService: ConfigService) {
    const url = this.configService.get<string>('SUPABASE_URL') ?? '';
    const key = this.configService.get<string>('SUPABASE_KEY') ?? '';
    this.supabase = createClient(url, key);
  }

  async processarPlanejamento(dto: CreatePlanejamentoDto, userId: string) {
    const resultado = this.calcularCronograma(dto);

    const cenarioId = await this.persistirCenario(dto, userId);

    if (cenarioId) {
      await this.persistirWishlist(dto.wishlist, cenarioId);
      await this.persistirResultado(resultado, cenarioId);
    }

    return {
      cenarioId,
      ...resultado,
    };
  }

  private calcularCronograma(dto: CreatePlanejamentoDto) {
    const { renda_mensal, gastos_fixos, faturas_cartao_previstas, wishlist } =
      dto;

    const comprometimentosParcelas = new Array(HORIZON_MESES).fill(0);
    let saldoAcumulado = 0;

    let wishlistPendente: ItemPendente[] = wishlist.map((item, index) => ({
      ...item,
      id: `${index}-${item.descricao}`,
    }));

    const cronograma: MesCronograma[] = [];
    let mesConclusao: number | null = null;

    for (let mes = 1; mes <= HORIZON_MESES; mes++) {
      const faturaCartao = faturas_cartao_previstas[mes - 1] ?? 0;
      const sobraMensal =
        renda_mensal -
        gastos_fixos -
        faturaCartao -
        comprometimentosParcelas[mes - 1];

      saldoAcumulado += sobraMensal;

      const comprasNoMes: CompraPlanejada[] = [];

      for (const item of [...wishlistPendente]) {
        const resultadoItem = this.tentarComprarItem({
          item,
          mesAtual: mes,
          saldoAcumulado,
          renda_mensal,
          gastos_fixos,
          faturas_cartao_previstas,
          comprometimentosParcelas,
        });

        if (resultadoItem) {
          comprasNoMes.push(resultadoItem.compra);
          saldoAcumulado = resultadoItem.saldoAcumulado;
          wishlistPendente = wishlistPendente.filter((i) => i.id !== item.id);
        }
      }

      cronograma.push({
        mes: `Mês ${mes}`,
        sobraMensal,
        saldoAcumuladoFinal: saldoAcumulado,
        compras: comprasNoMes,
      });

      if (wishlistPendente.length === 0) {
        mesConclusao = mes;
        break;
      }
    }

    const totalWishlist = wishlist.reduce((acc, curr) => acc + curr.valor, 0);

    return {
      diagnostico: {
        sobraMensalInicial:
          renda_mensal - gastos_fixos - (faturas_cartao_previstas[0] ?? 0),
        totalWishlist,
        mesesParaConclusao:
          mesConclusao !== null
            ? `Concluído em ${mesConclusao} ${mesConclusao === 1 ? 'mês' : 'meses'}`
            : `Não foi possível concluir a lista em ${HORIZON_MESES} meses com a renda informada`,
        itensNaoPlanejados: wishlistPendente.map((i) => i.descricao),
      },
      cronograma,
    };
  }

  private tentarComprarItem(params: {
    item: ItemPendente;
    mesAtual: number;
    saldoAcumulado: number;
    renda_mensal: number;
    gastos_fixos: number;
    faturas_cartao_previstas: number[];
    comprometimentosParcelas: number[];
  }): { compra: CompraPlanejada; saldoAcumulado: number } | null {
    const { item, saldoAcumulado } = params;

    if (item.condicao_pagamento === CondicaoPagamento.AVISTA) {
      return this.tentarAVista(item, saldoAcumulado);
    }

    return this.tentarParcelado(item, params.mesAtual, params);
  }

  private tentarAVista(
    item: ItemPendente,
    saldoAcumulado: number,
  ): { compra: CompraPlanejada; saldoAcumulado: number } | null {
    const desconto = item.desconto_avista_percentual ?? 0;
    const valorAvista = item.valor * (1 - desconto / 100);

    if (saldoAcumulado < valorAvista) return null;

    return {
      saldoAcumulado: saldoAcumulado - valorAvista,
      compra: {
        item: item.descricao,
        valorOriginal: item.valor,
        valorPago: valorAvista,
        metodoRecomendado:
          desconto > 0 ? `À vista com ${desconto}% de desconto` : 'À vista',
        justificativa:
          'Saldo acumulado suficiente para pagamento à vista sem comprometer o orçamento.',
      },
    };
  }

  private tentarParcelado(
    item: ItemPendente,
    mesAtual: number,
    params: {
      saldoAcumulado: number;
      renda_mensal: number;
      gastos_fixos: number;
      faturas_cartao_previstas: number[];
      comprometimentosParcelas: number[];
    },
  ): { compra: CompraPlanejada; saldoAcumulado: number } | null {
    const {
      renda_mensal,
      gastos_fixos,
      faturas_cartao_previstas,
      comprometimentosParcelas,
    } = params;

    for (let n = 1; n <= MAX_PARCELAS; n++) {
      const parcela = item.valor / n;
      const mesesEnvolvidos: number[] = [];
      let cabe = true;

      for (let k = 0; k < n; k++) {
        const mesFuturo = mesAtual + k;

        if (mesFuturo > HORIZON_MESES) {
          cabe = false;
          break;
        }

        const faturaFutura = faturas_cartao_previstas[mesFuturo - 1] ?? 0;
        const sobraFutura =
          renda_mensal -
          gastos_fixos -
          faturaFutura -
          comprometimentosParcelas[mesFuturo - 1];

        if (sobraFutura < parcela) {
          cabe = false;
          break;
        }

        mesesEnvolvidos.push(mesFuturo);
      }

      if (!cabe) continue;

      for (const mesFuturo of mesesEnvolvidos) {
        comprometimentosParcelas[mesFuturo - 1] += parcela;
      }

      return {
        saldoAcumulado: params.saldoAcumulado - parcela,
        compra: {
          item: item.descricao,
          valorOriginal: item.valor,
          valorPago: item.valor,
          metodoRecomendado:
            n === 1
              ? 'Pagamento único no mês corrente'
              : `Parcelado sem juros em ${n}x de R$ ${parcela.toFixed(2)}`,
          justificativa:
            n === 1
              ? 'O valor total coube no saldo livre do mês sem necessidade de parcelamento.'
              : `A parcela de R$ ${parcela.toFixed(2)} cabe no saldo livre de todos os ${n} meses envolvidos, sem comprometer o orçamento.`,
        },
      };
    }

    return null;
  }

  private async persistirCenario(
    dto: CreatePlanejamentoDto,
    userId: string,
  ): Promise<string | null> {
    try {
      const { data, error } = await this.supabase
        .from('cenarios')
        .insert([
          {
            user_id: userId,
            renda_mensal: dto.renda_mensal,
            gastos_fixos: dto.gastos_fixos,
            faturas_cartao_previstas: dto.faturas_cartao_previstas,
          },
        ])
        .select('id')
        .single();

      if (error) throw error;
      return data.id;
    } catch (error) {
      console.error('Erro ao persistir cenário:', error);
      return null;
    }
  }

  private async persistirWishlist(
    wishlist: WishlistItemDto[],
    cenarioId: string,
  ) {
    if (wishlist.length === 0) return;

    try {
      const itens = wishlist.map((item) => ({
        cenario_id: cenarioId,
        descricao: item.descricao,
        valor: item.valor,
        desconto_avista_percentual: item.desconto_avista_percentual || 0,
        condicao_pagamento: item.condicao_pagamento,
      }));

      const { error } = await this.supabase
        .from('wishlist_itens')
        .insert(itens);
      if (error) throw error;
    } catch (error) {
      console.error('Erro ao persistir wishlist:', error);
    }
  }

  private async persistirResultado(
    resultado: ReturnType<PlangoService['calcularCronograma']>,
    cenarioId: string,
  ) {
    try {
      const { error } = await this.supabase.from('resultados').insert([
        {
          cenario_id: cenarioId,
          sobra_mensal_inicial: resultado.diagnostico.sobraMensalInicial,
          total_wishlist: resultado.diagnostico.totalWishlist,
          meses_para_conclusao: resultado.diagnostico.mesesParaConclusao,
          itens_nao_planejados: resultado.diagnostico.itensNaoPlanejados,
          cronograma: resultado.cronograma,
        },
      ]);
      if (error) throw error;
    } catch (error) {
      console.error('Erro ao persistir resultado:', error);
    }
  }
}
