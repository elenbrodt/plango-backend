import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { WishlistItemSchema } from './wish-list-item.dto';

export const CreatePlanejamentoSchema = z.object({
  renda: z.number().nonnegative(),
  gastos_fixos: z.number().nonnegative(),
  gastos_previstos: z.number().nonnegative(),
  parcelas_restantes: z.number().nonnegative().optional(),
  wishlist: z.array(WishlistItemSchema),
});

export class CreatePlanejamentoDto extends createZodDto(
  CreatePlanejamentoSchema,
) {}
