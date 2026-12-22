import { z } from 'zod'

const monthDay = z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'Usa el formato MM-DD, por ejemplo 12-25.')

/**
 * Un mensaje de saludo/temporada opcional para mostrar discretamente en la portada del mes.
 * Debe traer exactamente una forma de aplicarse: un mes completo (`month`), un día fijo
 * cada año (`day`) o un rango de días (`from` + `to`, puede cruzar fin de año).
 */
export const greetingSchema = z.object({
  id: z.string().min(1).max(80),
  message: z.string().trim().min(1).max(220),
  month: z.number().int().min(1).max(12).optional(),
  day: monthDay.optional(),
  from: monthDay.optional(),
  to: monthDay.optional(),
}).refine((greeting) => Boolean(greeting.from) === Boolean(greeting.to), {
  message: 'Si usas "from" también debes incluir "to" (y viceversa).',
}).refine((greeting) => [greeting.month !== undefined, greeting.day !== undefined, greeting.from !== undefined].filter(Boolean).length === 1, {
  message: 'Cada mensaje debe usar exactamente una de estas opciones: "month", "day" o "from"/"to".',
})

export const greetingsSchema = z.array(greetingSchema).max(50)
