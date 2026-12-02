import { PartialType } from '@nestjs/mapped-types';
import { CreateUbicacionDto } from './create-ubicacione.dto';

export class UpdateUbicacionDto extends PartialType(CreateUbicacionDto) {}
