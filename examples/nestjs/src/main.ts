import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FuseClient } from '@open-source-cloud/fuse';
import { FuseModule } from '@open-source-cloud/fuse-nestjs';
import { BillingSteps } from './billing.steps.js';
import { PaymentsService } from './payments.service.js';
import { refundWorkflow } from './refund.workflow.js';

@Module({
  imports: [
    FuseModule.forRoot({
      url: process.env['FUSE_URL'] ?? 'http://localhost:9090',
      apiKey: process.env['FUSE_API_KEY'],
      package: 'example/billing',
      register: true,
      worker: { concurrency: 4 },
    }),
  ],
  providers: [BillingSteps, PaymentsService],
})
class AppModule {}

const app = await NestFactory.create(AppModule);
// Lets the steps in progress end when the platform stops the program.
app.enableShutdownHooks();
await app.listen(process.env['PORT'] ?? 3000);
// In a real project, do this in your deploy, or keep the workflow as a file and use `fuse apply`.
await app.get(FuseClient).saveWorkflow(refundWorkflow);
