// import { Injectable, NotFoundException } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { Professional } from './entities/professional.entity';
// import { CreateProfessionalDto } from './dto/create-professional.dto';
// import { UpdateProfessionalDto } from './dto/update-professional.dto';

// @Injectable()
// export class ProfessionalsService {
//   constructor(
//     @InjectRepository(Professional)
//     private readonly professionalRepository: Repository<Professional>,
//   ) {}

//   async create(createProfessionalDto: CreateProfessionalDto): Promise<Professional> {
//     const professional = this.professionalRepository.create(createProfessionalDto);
//     return await this.professionalRepository.save(professional);
//   }

//   async findAll(): Promise<Professional[]> {
//     return await this.professionalRepository.find({
//       order: { name: 'ASC' },
//     });
//   }

//   async findOne(id: string): Promise<Professional> {
//     const professional = await this.professionalRepository.findOne({
//       where: { id },
//     });

//     if (!professional) {
//       throw new NotFoundException(`Professional with ID ${id} not found`);
//     }

//     return professional;
//   }

//   async update(id: string, updateProfessionalDto: UpdateProfessionalDto): Promise<Professional> {
//     const professional = await this.findOne(id);
    
//     Object.assign(professional, updateProfessionalDto);
    
//     return await this.professionalRepository.save(professional);
//   }

//   async remove(id: string): Promise<void> {
//     const professional = await this.findOne(id);
//     await this.professionalRepository.remove(professional);
//   }
// }
// versao orm prisma

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProfessionalDto } from './dto/create-professional.dto';
import { UpdateProfessionalDto } from './dto/update-professional.dto';

@Injectable()
export class ProfessionalsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProfessionalDto: CreateProfessionalDto) {
    return await this.prisma.professional.create({
      data: createProfessionalDto,
    });
  }

  async findAll() {
    return await this.prisma.professional.findMany({
      orderBy: { name: 'asc' },
      include: { tasks: true }, // opcional se quiser trazer as tarefas
    });
  }

  async findOne(id: string) {
    const professional = await this.prisma.professional.findUnique({
      where: { id },
      include: { tasks: true },
    });

    if (!professional) {
      throw new NotFoundException(`Professional with ID ${id} not found`);
    }

    return professional;
  }

  async update(id: string, updateProfessionalDto: UpdateProfessionalDto) {
    const exists = await this.prisma.professional.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException(`Professional with ID ${id} not found`);
    }

    return await this.prisma.professional.update({
      where: { id },
      data: updateProfessionalDto,
    });
  }

  async remove(id: string): Promise<void> {
    const exists = await this.prisma.professional.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException(`Professional with ID ${id} not found`);
    }

    await this.prisma.professional.delete({ where: { id } });
  }
}
