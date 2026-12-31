// Imagens que a pessoa escolheu para a Início
import type { RequestHandler } from 'express'
import { check } from '../errors.ts'
import { userOf } from '../middlewares/auth.ts'
import type { Handler } from '../middlewares/validate.ts'
import type { ImagesRepository } from '../repositories/images.repository.ts'
import { Slot, type ImageRemove, type ImageSave } from '../schemas/images.schema.ts'

const slotOf = (value: unknown) => {
  const slot = Slot.safeParse(value)
  check(slot.success, 'Não encontrado.', 404)
  return slot.data
}

// O tipo vem do começo do arquivo, não do que a tela diz: só JPEG, PNG e WebP entram (SVG pode levar script)
function typeOf(data: Buffer) {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg'
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP') return 'image/webp'
}

export function imagesController(images: ImagesRepository) {
  const list: RequestHandler = async (_req, res) => {
    const all = await images.list(userOf(res).id)
    res.json(Object.fromEntries(all.map((i) => [i.slot, { position: i.position, version: Number(i.changed) }])))
  }

  const show: RequestHandler = async (req, res) => {
    const image = await images.find(userOf(res).id, slotOf(req.params.slot))
    check(image, 'Não encontrado.', 404)
    res.type(image.type).send(Buffer.from(image.data))
  }

  const save: Handler<typeof ImageSave> = async (req, res) => {
    const { id } = userOf(res), slot = slotOf(req.params.slot), { data, position } = req.body
    if (data === undefined) check(await images.move(id, slot, position), 'Não encontrado.', 404)
    else {
      const bytes = Buffer.from(data, 'base64'), type = typeOf(bytes)
      check(type, 'Use uma imagem JPEG, PNG ou WebP.')
      await images.save(id, slot, { type, data: new Uint8Array(bytes), position })
    }
    res.json({ ok: true })
  }

  const remove: Handler<typeof ImageRemove> = async (req, res) => {
    await images.remove(userOf(res).id, slotOf(req.params.slot))
    res.json({ ok: true })
  }

  return { list, show, save, remove }
}
