import { z } from 'zod'
import { site } from '@/config/site'

export const deliveryOptions = [
  { value: 'domicilio', label: 'Domicilio', hint: 'Te lo llevamos a casa' },
  { value: 'recoger', label: 'Recoger en tienda', hint: `En ${site.stores.map((s) => s.name).join(' o ')}` },
] as const

export const checkoutSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Cuéntanos tu nombre (mínimo 2 letras).')
      .max(60, 'Máximo 60 caracteres.'),
    phone: z
      .string()
      .trim()
      .max(20, 'Máximo 20 caracteres.')
      .refine(
        (v) => v === '' || (/^[+\d\s()-]{7,20}$/.test(v) && v.replace(/\D/g, '').length >= 7),
        'Escribe un teléfono válido.',
      ),
    delivery: z.enum(['domicilio', 'recoger'], { message: 'Elige cómo quieres recibir tu pedido.' }),
    address: z.string().trim().max(120, 'Máximo 120 caracteres.'),
    /** Sede donde lo recoge (solo con "recoger") */
    store: z.string(),
    neighborhood: z.string().trim().max(60, 'Máximo 60 caracteres.'),
    giftWrap: z.boolean(),
    notes: z.string().trim().max(300, 'Máximo 300 caracteres.'),
  })
  .superRefine((data, ctx) => {
    if (data.delivery === 'domicilio' && data.address.length < 5) {
      ctx.addIssue({
        code: 'custom',
        path: ['address'],
        message: 'Necesitamos la dirección para el domicilio.',
      })
    }
    if (data.delivery === 'recoger' && !site.stores.some((s) => s.id === data.store)) {
      ctx.addIssue({ code: 'custom', path: ['store'], message: 'Elige en qué sede lo recoges.' })
    }
  })

export type CheckoutValues = z.infer<typeof checkoutSchema>

export const checkoutDefaults: CheckoutValues = {
  name: '',
  phone: '',
  delivery: 'domicilio',
  address: '',
  store: '',
  neighborhood: '',
  giftWrap: false,
  notes: '',
}
