import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { cleanupOpenApiDoc } from 'nestjs-zod';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('API Plango')
    .setDescription('Docs da API Plango')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const documentFactory = () =>
    cleanupOpenApiDoc(SwaggerModule.createDocument(app, config));

  SwaggerModule.setup('api', app, documentFactory, {
    jsonDocumentUrl: 'api/json',
    ui: true,
    raw: ['json'],
  });

  app.enableCors();

  const port = process.env.PORT || 8080;
  await app.listen(port);
}
bootstrap();
