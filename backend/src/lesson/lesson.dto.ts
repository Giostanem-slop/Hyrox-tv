import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { FORMATS, type Format } from '../domain/types.js';

export const MAX_STATIONS = 24;
export const MAX_ROTATIONS = 40;

export class WarmupDto {
  @IsBoolean()
  enabled: boolean;

  @IsInt() @Min(0) @Max(30)
  runMinutes: number;

  @IsInt() @Min(10) @Max(300)
  stepSeconds: number;
}

export class CreateLessonDto {
  @IsIn(FORMATS)
  format: Format;

  @IsInt() @Min(10) @Max(1800)
  workSec: number;

  @IsInt() @Min(0) @Max(600)
  changeSec: number;

  @IsObject()
  @ValidateNested()
  @Type(() => WarmupDto)
  warmup: WarmupDto;

  /** L'ordine conta: i gruppi si formano seguendo i tocchi. */
  @IsArray() @ArrayNotEmpty() @ArrayUnique() @ArrayMaxSize(60)
  @IsString({ each: true })
  presentIds: string[];

  @IsOptional() @IsArray() @ArrayNotEmpty() @ArrayMaxSize(MAX_STATIONS)
  @IsString({ each: true })
  stations?: string[];

  @IsOptional() @IsInt() @Min(1) @Max(MAX_ROTATIONS)
  rotations?: number;
}

export class PhaseDto {
  /** Fase che l'istruttore vedeva: evita che un doppio tocco salti due volte. */
  @IsInt() @Min(0)
  fromPhase: number;
}

export class PlanDto {
  @IsArray() @ArrayNotEmpty() @ArrayMaxSize(MAX_STATIONS)
  @IsString({ each: true })
  stations: string[];

  @IsInt() @Min(1) @Max(MAX_ROTATIONS)
  rotations: number;
}

export class StationDto {
  @IsString()
  exerciseId: string;
}

export class StudentRefDto {
  @IsString()
  studentId: string;
}

export class MoveStudentDto extends StudentRefDto {
  @IsString()
  toGroupId: string;
}

export class MoveGroupDto {
  @IsString()
  groupId: string;

  @IsInt() @Min(0) @Max(MAX_STATIONS - 1)
  stationIndex: number;
}
