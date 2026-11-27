import { PartialType } from '@nestjs/mapped-types';
import { CreateUbicacionDto } from './create-ubicacione.dto';

export class UpdateUbicacioneDto extends PartialType(CreateUbicacionDto) {}
