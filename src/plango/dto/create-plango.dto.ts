import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export enum CondicaoPagamento {
  AVISTA = 'AVISTA',
  PARCELADO = 'PARCELADO',
}

export const WishlistItemSchema = z.object({
  descricao: z.string(),

  valor: z.number().min(0, 'O valor deve ser maior ou igual a 0'),

  desconto_avista_percentual: z
    .number()
    .min(0, 'O desconto deve ser maior ou igual a 0')
    .optional(),

  condicao_pagamento: CondicaoPagamento,
});

export type WishlistItemDto = z.infer<typeof WishlistItemSchema>;

export const CreatePlanejamentoSchema = z.object({
  renda_mensal: z.number().min(0, 'A renda mensal deve ser maior ou igual a 0'),
  gastos_fixos: z
    .number()
    .min(0, 'Os gastos fixos devem ser maior ou igual a 0'),
  faturas_cartao_previstas: z.array(
    z.number().min(0, 'A fatura deve ser maior ou igual a 0'),
  ),

  wishlist: z.array(WishlistItemSchema),
});

export class CreatePlanejamentoDto extends createZodDto(
  CreatePlanejamentoSchema,
) {}
