import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

export const WishlistItemSchema = z.object({
  descricao: z.string().max(255),
  valor: z.number().nonnegative(),
  desconto_avista: z.number().nonnegative().optional(),
  condicao_preferencial: z.string().max(255).optional(),
});

export class WishlistItemDto extends createZodDto(WishlistItemSchema) {}
