import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CreatePlanejamentoDto } from './dto/create-plango.dto';

@Injectable()
export class PlangoService {
  private supabase: SupabaseClient;

  constructor(private configService: ConfigService) {
    const url = this.configService.get<string>('SUPABASE_URL') ?? '';
    const key = this.configService.get<string>('SUPABASE_KEY') ?? '';
    this.supabase = createClient(url, key);
  }

  async processarPlanejamento(dto: CreatePlanejamentoDto) {
    const {
      renda,
      gastos_fixos,
      gastos_previstos,
      parcelas_restantes = 3,
      wishlist = [],
    } = dto;

    // 1. Persistir no Supabase
    try {
      const { data: cenario } = await this.supabase
        .from('cenarios')
        .insert([{ renda, gastos_fixos, gastos_previstos, parcelas_restantes }])
        .select()
        .single();

      if (cenario && wishlist.length > 0) {
        const itens = wishlist.map((item) => ({
          cenario_id: cenario.id,
          descricao: item.descricao,
          valor: item.valor,
          desconto_avista: item.desconto_avista || 0,
          condicao_preferencial: item.condicao_preferencial || 'AVISTA',
        }));
        await this.supabase.from('wishlist_itens').insert(itens);
      }
    } catch (error) {
      console.error('Erro na persistência do Supabase:', error);
    }

    // 2. Lógica de Projeção Financeira (Próximos 6 meses)
    const meses: Array<{
      mes: string;
      sobraMensal: number;
      saldoAcumuladoFinal: number;
      compras: Array<{
        item: string;
        valorOriginal: number;
        valorPago: number;
        metodoRecomendado: string;
        justificativa: string;
      }>;
    }> = [];
    let saldoAcumulado = 0;
    const wishlistRestante = [...wishlist];

    for (let m = 1; m <= 6; m++) {
      const faturasCartaoAtual = m <= parcelas_restantes ? gastos_previstos : 0;
      const sobraMensal = renda - gastos_fixos - faturasCartaoAtual;

      saldoAcumulado += sobraMensal;
      const comprasNoMes: Array<{
        item: string;
        valorOriginal: number;
        valorPago: number;
        metodoRecomendado: string;
        justificativa: string;
      }> = [];

      for (let i = wishlistRestante.length - 1; i >= 0; i--) {
        const item = wishlistRestante[i];
        const valorAvista = item.valor - (item.desconto_avista || 0);

        if (saldoAcumulado >= valorAvista) {
          saldoAcumulado -= valorAvista;
          comprasNoMes.push({
            item: item.descricao,
            valorOriginal: item.valor,
            valorPago: valorAvista,
            metodoRecomendado: 'À Vista / Pix (com Desconto)',
            justificativa: `Saldo acumulado suficiente no mês ${m} para pagamento à vista.`,
          });
          wishlistRestante.splice(i, 1);
        } else if (item.valor / 4 <= sobraMensal && m === 1) {
          const parcela = item.valor / 4;
          saldoAcumulado -= parcela;
          comprasNoMes.push({
            item: item.descricao,
            valorOriginal: item.valor,
            valorPago: item.valor,
            metodoRecomendado: `Parcelado sem Juros (4x de R$ ${parcela.toFixed(2)})`,
            justificativa:
              'O valor da parcela cabe perfeitamente no seu saldo livre mensal.',
          });
          wishlistRestante.splice(i, 1);
        }
      }

      meses.push({
        mes: `Mês ${m}`,
        sobraMensal,
        saldoAcumuladoFinal: Math.max(0, saldoAcumulado),
        compras: comprasNoMes,
      });
    }

    const totalWishlist = wishlist.reduce((acc, curr) => acc + curr.valor, 0);

    return {
      diagnostico: {
        sobraMensalInicial: renda - gastos_fixos - gastos_previstos,
        totalWishlist,
        mesesParaConclusao:
          wishlistRestante.length === 0
            ? 'Concluído em 6 meses'
            : 'Mais de 6 meses',
      },
      cronograma: meses,
    };
  }
}
