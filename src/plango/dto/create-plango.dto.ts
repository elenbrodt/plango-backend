import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { WishlistItemSchema } from './wish-list-item.dto';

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
