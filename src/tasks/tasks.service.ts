// // import {
// //   Injectable,
// //   NotFoundException,
// //   BadRequestException,
// // } from '@nestjs/common';
// // import { InjectRepository } from '@nestjs/typeorm';
// // import { Repository } from 'typeorm';
// // import { Task } from './entities/task.entity';
// // import { Professional } from '../professionals/entities/professional.entity';
// // import { SupabaseService } from 'src/supabase/supabase.service';

// // @Injectable()
// // export class TasksService {
// //   constructor(
// //     @InjectRepository(Task)
// //     private readonly taskRepository: Repository<Task>,
// //     @InjectRepository(Professional)
// //     private readonly professionalRepository: Repository<Professional>,
// //     private readonly supabaseService: SupabaseService,
// //   ) {}

// //   async create(
// //     body: any,
// //     files?: { image?: Express.Multer.File; audio?: Express.Multer.File },
// //   ): Promise<Task> {
// //     const { title, description, status, dueDate, assignedToId } = body;
// //     if (!title) throw new BadRequestException('Título é obrigatório');

// //     const task = this.taskRepository.create({
// //       title,
// //       description,
// //       status: status || 'A Fazer',
// //       dueDate,
// //     });

// //     if (assignedToId) {
// //       const professional = await this.professionalRepository.findOne({
// //         where: { id: assignedToId },
// //       });
// //       if (!professional)
// //         throw new NotFoundException('Profissional não encontrado');
// //       task.assignedTo = professional;
// //       task.assignedToId = assignedToId;
// //     }

// //     // Upload de imagem
// //     if (files?.image) {
// //       const path = `images/${Date.now()}-${Math.random().toString(36).substring(7)}.${files.image.originalname.split('.').pop()}`;
// //       task.imageUrl = await this.supabaseService.uploadFile(files.image, path, 'image');
// //     }

// //     // Upload de áudio
// //     if (files?.audio) {
// //       const path = `audios/${Date.now()}-${Math.random().toString(36).substring(7)}.${files.audio.originalname.split('.').pop()}`;
// //       task.audioUrl = await this.supabaseService.uploadFile(files.audio, path, 'audio');
// //     }

// //     return this.taskRepository.save(task);
// //   }

// //   async findAll(): Promise<Task[]> {
// //     return this.taskRepository.find({
// //       relations: ['assignedTo'],
// //       order: { createdAt: 'DESC' },
// //     });
// //   }

// //   async findOne(id: string): Promise<Task> {
// //     const task = await this.taskRepository.findOne({
// //       where: { id },
// //       relations: ['assignedTo'],
// //     });
// //     if (!task) throw new NotFoundException('Task não encontrada');
// //     return task;
// //   }

// //  async update(id: string, body: any): Promise<Task> {
// //   const task = await this.taskRepository.findOne({
// //     where: { id },
// //     relations: ['assignedTo'] // Carrega a relação
// //   });

// //   if (!task) {
// //     throw new Error('Task não encontrada');
// //   }

// //   // Converte a string de data para Date se existir
// //   if (body.dueDate) {
// //     body.dueDate = new Date(body.dueDate);
// //   }

// //   Object.assign(task, body);
// //   return this.taskRepository.save(task);
// // }

// //   async remove(id: string): Promise<void> {
// //     const task = await this.findOne(id);

// //     // Deletar imagem
// //     if (task.imageUrl) {
// //       const { path, type } = this.supabaseService.extractPathFromUrl(task.imageUrl);
// //       await this.supabaseService.deleteFile(path, type);
// //     }

// //     // Deletar áudio
// //     if (task.audioUrl) {
// //       const { path, type } = this.supabaseService.extractPathFromUrl(task.audioUrl);
// //       await this.supabaseService.deleteFile(path, type);
// //     }

// //     await this.taskRepository.remove(task);
// //   }
// // }

// import {
//   Injectable,
//   NotFoundException,
//   BadRequestException,
// } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository } from 'typeorm';
// import { Task } from './entities/task.entity';
// import { Professional } from '../professionals/entities/professional.entity';
// import { SupabaseService } from 'src/supabase/supabase.service';

// @Injectable()
// export class TasksService {
//   constructor(
//     @InjectRepository(Task)
//     private readonly taskRepository: Repository<Task>,
//     @InjectRepository(Professional)
//     private readonly professionalRepository: Repository<Professional>,
//     private readonly supabaseService: SupabaseService,
//   ) {}

//   // async create(
//   //   body: {
//   //     title: string;
//   //     description?: string;
//   //     status?: string;
//   //     dueDate?: string | Date;
//   //     assignedToId?: string;
//   //   },
//   //   files?: { image?: Express.Multer.File; audio?: Express.Multer.File },
//   // ): Promise<Task> {
//   //   console.log('=== INICIANDO CRIAÇÃO DE TASK NO SERVICE ===');
//   //   console.log('Dados do body:', body);
//   //   console.log('Arquivos recebidos:', files);

//   //   const { title, description, status, dueDate, assignedToId } = body;

//   //   if (!title?.trim()) {
//   //     throw new BadRequestException('Título é obrigatório');
//   //   }

//   //   const taskData: Partial<Task> = {
//   //     title: title.trim(),
//   //     description: description?.trim() || undefined,
//   //     status: status || 'A Fazer',
//   //   };

//   //   if (dueDate) {
//   //     taskData.dueDate = new Date(dueDate);
//   //   }

//   //   if (assignedToId) {
//   //     const professional = await this.professionalRepository.findOne({
//   //       where: { id: assignedToId },
//   //     });
//   //     if (!professional) {
//   //       throw new NotFoundException('Profissional não encontrado');
//   //     }
//   //     taskData.assignedTo = professional;
//   //     taskData.assignedToId = assignedToId;
//   //   }

//   //   const task = this.taskRepository.create(taskData);

//   //   // Upload de imagem
//   //   if (files?.image?.[0]) {
//   //     console.log('Fazendo upload da imagem...');
//   //     try {
//   //       const ext = files.image[0].originalname.split('.').pop();
//   //       const path = `images/${Date.now()}-${Math.random()
//   //         .toString(36)
//   //         .substring(7)}.${ext}`;
//   //       const imageUrl = await this.supabaseService.uploadFile(
//   //         files.image[0],
//   //         path,
//   //         'image',
//   //       );
//   //       task.imageUrl = imageUrl;
//   //       console.log('Imagem uploadada:', imageUrl);
//   //     } catch (error) {
//   //       console.error('Erro no upload da imagem:', error);
//   //     }
//   //   }

//   //   // Upload de áudio
//   //   if (files?.audio?.[0]) {
//   //     console.log('Fazendo upload do áudio...');
//   //     try {
//   //       const ext = files.audio[0].originalname.split('.').pop();
//   //       const path = `audios/${Date.now()}-${Math.random()
//   //         .toString(36)
//   //         .substring(7)}.${ext}`;
//   //       const audioUrl = await this.supabaseService.uploadFile(
//   //         files.audio[0],
//   //         path,
//   //         'audio',
//   //       );
//   //       task.audioUrl = audioUrl;
//   //       console.log('Áudio uploadado:', audioUrl);
//   //     } catch (error) {
//   //       console.error('Erro no upload do áudio:', error);
//   //     }
//   //   }

//   //   const savedTask = await this.taskRepository.save(task);
//   //   console.log('Task criada com sucesso:', savedTask);
//   //   return savedTask;
//   // }

//   async create(
//   body: {
//     title: string;
//     description?: string;
//     status?: string;
//     dueDate?: string | Date;
//     assignedToId?: string;
//   },
//   files?: { image?: Express.Multer.File[]; audio?: Express.Multer.File[] }, // Corrigido para array
// ): Promise<Task> {
//   console.log('=== INICIANDO CRIAÇÃO DE TASK NO SERVICE ===');
//   console.log('Dados do body:', body);
//   console.log('Arquivos recebidos:', files);

//   const { title, description, status, dueDate, assignedToId } = body;

//   if (!title?.trim()) {
//     throw new BadRequestException('Título é obrigatório');
//   }

//   const taskData: Partial<Task> = {
//     title: title.trim(),
//     description: description?.trim() || undefined,
//     status: status || 'A Fazer',
//   };

//   if (dueDate) {
//     taskData.dueDate = new Date(dueDate);
//   }

//   if (assignedToId) {
//     const professional = await this.professionalRepository.findOne({
//       where: { id: assignedToId },
//     });
//     if (!professional) {
//       throw new NotFoundException('Profissional não encontrado');
//     }
//     taskData.assignedTo = professional;
//     taskData.assignedToId = assignedToId;
//   }

//   const task = this.taskRepository.create(taskData);

//   // Upload de imagem - CORRIGIDO
//   if (files?.image?.[0]) {
//     console.log('Fazendo upload da imagem...');
//     try {
//       const imageFile = files.image[0];
//       const ext = imageFile.originalname.split('.').pop();
//       const path = `images/${Date.now()}-${Math.random()
//         .toString(36)
//         .substring(7)}.${ext}`;
//       const imageUrl = await this.supabaseService.uploadFile(
//         imageFile,
//         path,
//         'image',
//       );
//       task.imageUrl = imageUrl;
//       console.log('Imagem uploadada:', imageUrl);
//     } catch (error) {
//       console.error('Erro no upload da imagem:', error);
//       throw new BadRequestException('Erro ao fazer upload da imagem');
//     }
//   }

//   // Upload de áudio - CORRIGIDO
//   if (files?.audio?.[0]) {
//     console.log('Fazendo upload do áudio...');
//     try {
//       const audioFile = files.audio[0];
//       const ext = audioFile.originalname.split('.').pop();
//       const path = `audios/${Date.now()}-${Math.random()
//         .toString(36)
//         .substring(7)}.${ext}`;
//       const audioUrl = await this.supabaseService.uploadFile(
//         audioFile,
//         path,
//         'audio',
//       );
//       task.audioUrl = audioUrl;
//       console.log('Áudio uploadado:', audioUrl);
//     } catch (error) {
//       console.error('Erro no upload do áudio:', error);
//       throw new BadRequestException('Erro ao fazer upload do áudio');
//     }
//   }

//   const savedTask = await this.taskRepository.save(task);
//   console.log('Task criada com sucesso:', savedTask);
//   return savedTask;
// }

//   async findAll(): Promise<Task[]> {
//     return this.taskRepository.find({
//       relations: ['assignedTo'],
//       order: { createdAt: 'DESC' },
//     });
//   }

//   async findOne(id: string): Promise<Task> {
//     const task = await this.taskRepository.findOne({
//       where: { id },
//       relations: ['assignedTo'],
//     });
//     if (!task) throw new NotFoundException('Task não encontrada');
//     return task;
//   }

//   async update(
//     id: string,
//     body: {
//       title?: string;
//       description?: string;
//       status?: string;
//       dueDate?: string | Date | null;
//       assignedToId?: string | null;
//     },
//   ): Promise<Task> {
//     console.log('=== INICIANDO ATUALIZAÇÃO DE TASK ===');
//     console.log('ID da task:', id);
//     console.log('Dados para atualização:', body);

//     const task = await this.taskRepository.findOne({
//       where: { id },
//       relations: ['assignedTo'],
//     });

//     if (!task) {
//       throw new NotFoundException('Task não encontrada');
//     }

//     const updateData: Partial<Task> = {};

//     if (body.title !== undefined) {
//       updateData.title = body.title.trim();
//     }

//     if (body.description !== undefined) {
//       updateData.description = body.description?.trim() || undefined;
//     }

//     if (body.status !== undefined) {
//       updateData.status = body.status;
//     }

//     if (body.dueDate !== undefined) {
//       updateData.dueDate = body.dueDate ? new Date(body.dueDate) : undefined;
//     }

//     if (body.assignedToId !== undefined) {
//       if (body.assignedToId === null) {
//         updateData.assignedTo = undefined;
//         updateData.assignedToId = undefined;
//       } else {
//         const professional = await this.professionalRepository.findOne({
//           where: { id: body.assignedToId },
//         });
//         if (!professional) {
//           throw new NotFoundException('Profissional não encontrado');
//         }
//         updateData.assignedTo = professional;
//         updateData.assignedToId = body.assignedToId;
//       }
//     }

//     console.log('Dados processados para atualização:', updateData);

//     Object.assign(task, updateData);

//     const updatedTask = await this.taskRepository.save(task);
//     console.log('Task atualizada com sucesso:', updatedTask);

//     // Recarregar com relação
//     const finalTask = await this.taskRepository.findOne({
//       where: { id },
//       relations: ['assignedTo'],
//     });

//     if (!finalTask) {
//       throw new NotFoundException('Task não encontrada após atualização');
//     }

//     return finalTask;
//   }

//   async remove(id: string): Promise<void> {
//     console.log('=== INICIANDO EXCLUSÃO DE TASK ===');
//     console.log('ID da task:', id);

//     const task = await this.findOne(id);

//     if (task.imageUrl) {
//       console.log('Deletando imagem do Supabase...');
//       try {
//         const { path, type } = this.supabaseService.extractPathFromUrl(task.imageUrl);
//         await this.supabaseService.deleteFile(path, type);
//         console.log('Imagem deletada do Supabase');
//       } catch (error) {
//         console.error('Erro ao deletar imagem:', error);
//       }
//     }

//     if (task.audioUrl) {
//       console.log('Deletando áudio do Supabase...');
//       try {
//         const { path, type } = this.supabaseService.extractPathFromUrl(task.audioUrl);
//         await this.supabaseService.deleteFile(path, type);
//         console.log('Áudio deletado do Supabase');
//       } catch (error) {
//         console.error('Erro ao deletar áudio:', error);
//       }
//     }

//     await this.taskRepository.remove(task);
//     console.log('Task deletada com sucesso');
//   }

//   async updateStatus(id: string, status: string): Promise<Task> {
//     console.log('=== ATUALIZANDO STATUS DA TASK ===');
//     console.log('ID:', id);
//     console.log('Novo status:', status);

//     const task = await this.taskRepository.findOne({
//       where: { id },
//       relations: ['assignedTo'],
//     });

//     if (!task) {
//       throw new NotFoundException('Task não encontrada');
//     }

//     task.status = status;
//     const updatedTask = await this.taskRepository.save(task);
//     console.log('Status atualizado com sucesso');
//     return updatedTask;
//   }
// }

// versao prisma
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { SupabaseService } from 'src/supabase/supabase.service';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly supabaseService: SupabaseService,
  ) {}

  async create(
    body: {
      title: string;
      description?: string;
      status?: string;
      dueDate?: string | Date;
      assignedToId?: string;
    },
    files?: { image?: Express.Multer.File[]; audio?: Express.Multer.File[] },
  ) {
    console.log('=== INICIANDO CRIAÇÃO DE TASK (PRISMA) ===');
    console.log('Body recebido:', body);

    const { title, description, status, dueDate, assignedToId } = body;
    if (!title?.trim()) throw new BadRequestException('Título é obrigatório');

    // 🔹 Verifica profissional (se enviado)
    if (assignedToId) {
      const exists = await this.prisma.professional.findUnique({
        where: { id: assignedToId },
      });
      if (!exists) throw new NotFoundException('Profissional não encontrado');
    }

    // 🔹 Criação básica da task
    const data: any = {
      title: title.trim(),
      description: description?.trim() || null,
      status: status || 'A Fazer',
      dueDate: dueDate ? new Date(dueDate) : null,
      assignedToId: assignedToId || null,
    };

    // 🔹 Uploads (imagem e áudio)
    if (files?.image?.[0]) {
      const imageFile = files.image[0];
      const ext = imageFile.originalname.split('.').pop();
      const path = `images/${Date.now()}-${Math.random()
        .toString(36)
        .substring(7)}.${ext}`;
      data.imageUrl = await this.supabaseService.uploadFile(
        imageFile,
        path,
        'image',
      );
    }

    if (files?.audio?.[0]) {
      const audioFile = files.audio[0];
      const ext = audioFile.originalname.split('.').pop();
      const path = `audios/${Date.now()}-${Math.random()
        .toString(36)
        .substring(7)}.${ext}`;
      data.audioUrl = await this.supabaseService.uploadFile(
        audioFile,
        path,
        'audio',
      );
    }

    const task = await this.prisma.task.create({
      data,
      include: { assignedTo: true },
    });

    console.log('✅ Task criada com sucesso:', task);
    return task;
  }

  async findAll() {
    return this.prisma.task.findMany({
      include: { assignedTo: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { assignedTo: true },
    });
    if (!task) throw new NotFoundException('Task não encontrada');
    return task;
  }

  async update(
    id: string,
    body: {
      title?: string;
      description?: string;
      status?: string;
      dueDate?: string | Date | null;
      assignedToId?: string | null;
    },
  ) {
    console.log('=== ATUALIZANDO TASK ===', id, body);

    const existing = await this.prisma.task.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Task não encontrada');

    const data: any = {};

    if (body.title !== undefined) data.title = body.title.trim();
    if (body.description !== undefined)
      data.description = body.description?.trim() || null;
    if (body.status !== undefined) data.status = body.status;
    if (body.dueDate !== undefined)
      data.dueDate = body.dueDate ? new Date(body.dueDate) : null;

    if (body.assignedToId !== undefined) {
      if (body.assignedToId === null) {
        data.assignedToId = null;
      } else {
        const exists = await this.prisma.professional.findUnique({
          where: { id: body.assignedToId },
        });
        if (!exists) throw new NotFoundException('Profissional não encontrado');
        data.assignedToId = body.assignedToId;
      }
    }

    const updated = await this.prisma.task.update({
      where: { id },
      data,
      include: { assignedTo: true },
    });

    console.log('✅ Task atualizada:', updated);
    return updated;
  }

  async remove(id: string) {
    console.log('=== EXCLUINDO TASK ===', id);

    const task = await this.findOne(id);

    // 🔹 Deleta imagem
    if (task.imageUrl) {
      const { path, type } = this.supabaseService.extractPathFromUrl(
        task.imageUrl,
      );
      await this.supabaseService.deleteFile(path, type);
    }

    // 🔹 Deleta áudio
    if (task.audioUrl) {
      const { path, type } = this.supabaseService.extractPathFromUrl(
        task.audioUrl,
      );
      await this.supabaseService.deleteFile(path, type);
    }

    await this.prisma.task.delete({ where: { id } });
    console.log('✅ Task deletada com sucesso');
  }

  async updateStatus(id: string, status: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task não encontrada');

    const updated = await this.prisma.task.update({
      where: { id },
      data: { status },
      include: { assignedTo: true },
    });

    console.log('✅ Status atualizado:', updated.status);
    return updated;
  }

  async findAllPaginated(params: {
    page?: number;
    limit?: number;
    status?: string;
    assignedToId?: string;
    search?: string;
  }) {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    // Filtro por status
    if (params.status) {
      where.status = params.status;
    }

    // Filtro por profissional
    if (params.assignedToId) {
      where.assignedToId = params.assignedToId;
    }

    // Busca por título ou descrição
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [tasks, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: { assignedTo: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1,
      },
    };
  }

  // tasks.service.ts (adicione este método)
async findOverdue() {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Começo do dia de hoje

  return this.prisma.task.findMany({
    where: {
      dueDate: {
        lt: today, // Tarefas com dueDate anterior a hoje
      },
      status: {
        not: 'Concluído', // Apenas tarefas não concluídas
      },
    },
    include: { assignedTo: true },
    orderBy: { dueDate: 'asc' }, // Ordena pelas mais antigas primeiro
  });
}

  // Para pegar tarefas por status
  async findByStatus(status: string, limit?: number) {
    return this.prisma.task.findMany({
      where: { status },
      include: { assignedTo: true },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
