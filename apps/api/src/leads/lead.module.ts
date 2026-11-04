import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LeadController } from './lead.controller.js';
import { LeadRepository } from './lead.repository.js';
import { LeadSchema } from './lead.schema.js';
import { LeadService } from './lead.service.js';
@Module({
  imports: [MongooseModule.forFeature([{ name: 'Lead', schema: LeadSchema }])],
  controllers: [LeadController],
  providers: [LeadRepository, LeadService],
  exports: [LeadService],
})
export class LeadModule {}
