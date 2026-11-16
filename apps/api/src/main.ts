import 'reflect-metadata'
import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import type { Response } from 'express'
import { AppModule } from './app.module'

@Catch()
class FilterGalat implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>()
    if (exception instanceof HttpException) {
      const body = exception.getResponse()
      res.status(exception.getStatus()).json(typeof body === 'string' ? { pesan: body } : body)
      return
    }
    console.error(exception)
    res.status(500).json({ pesan: 'Terjadi gangguan. Coba lagi.' })
  }
}

async function mulai() {
  const app = await NestFactory.create(AppModule)
  app.setGlobalPrefix('v1')
  app.useGlobalFilters(new FilterGalat())
  const port = Number(process.env.PORT ?? 4000)
  await app.listen(port)
  console.log(`api siap di ${port}`)
}

void mulai()
