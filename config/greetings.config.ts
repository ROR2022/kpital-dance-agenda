import { greetingsSchema } from './greetings.schema'
import greetingsJson from '@/public/greetings.json'

// Mensajes de saludo/temporada, opcionales, mostrados de forma discreta en la
// portada del mes. Para añadir o cambiar mensajes, edita public/greetings.json;
// no hace falta tocar este archivo ni ningún componente.
export const greetings = greetingsSchema.parse(greetingsJson)
