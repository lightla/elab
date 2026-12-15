import { Module } from '@nestjs/common';
import { LabController } from './lab.controller.js';
import { LabService } from './lab.service.js';
import {
  InMemoryNotesRepository,
  NOTES_REPOSITORY,
} from './notes.repository.js';

@Module({
  controllers: [LabController],
  providers: [
    LabService,
    { provide: NOTES_REPOSITORY, useClass: InMemoryNotesRepository },
  ],
})
export class LabModule {}
