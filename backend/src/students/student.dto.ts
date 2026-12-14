import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class StudentDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  firstName: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(40)
  lastName?: string;

  @Transform(trim)
  @IsOptional()
  @IsString()
  @MaxLength(14)
  nickname?: string;

  @IsOptional()
  @IsBoolean()
  defaultPresent?: boolean;
}
