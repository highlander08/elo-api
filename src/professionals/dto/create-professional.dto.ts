import { IsString, IsOptional, MaxLength } from 'class-validator';

export class CreateProfessionalDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsString()
  @MaxLength(100)
  role: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  contact?: string;
}