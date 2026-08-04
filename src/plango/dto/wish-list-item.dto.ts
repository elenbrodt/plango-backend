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

  condicao_pagamento: z.enum(CondicaoPagamento),
});

export type WishlistItemDto = z.infer<typeof WishlistItemSchema>;
