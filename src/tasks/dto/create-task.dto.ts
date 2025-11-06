import { IsString, IsOptional, IsDateString, IsIn, MinLength } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @MinLength(1, { message: 'Título não pode estar vazio' })
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsIn(['A Fazer', 'Em Progresso', 'Revisão', 'Concluído'])
  @IsOptional()
  status?: string;

  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @IsString()
  @IsOptional()
  assignedToId?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsString()
  @IsOptional()
  audioUrl?: string;
}