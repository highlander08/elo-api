// import {
//   Body,
//   Controller,
//   Delete,
//   Get,
//   HttpException,
//   HttpStatus,
//   Param,
//   Patch,
//   Post,
//   Put,
//   Query,
//   UploadedFiles,
//   UseInterceptors,
// } from '@nestjs/common';
// import { FilesInterceptor } from '@nestjs/platform-express';
// import { SupabaseService } from 'src/supabase/supabase.service';
// import { TasksService } from './tasks.service';

// @Controller('tasks')
// export class TasksController {
//   constructor(
//     private readonly tasksService: TasksService,
//     private readonly supabaseService: SupabaseService,
//   ) {}

//   // // No TasksController - ADICIONE ESTE MÉTODO
//   @Patch(':id/status')
//   async updateStatus(
//     @Param('id') id: string,
//     @Body() body: { status: string },
//   ) {
//     try {
//       return await this.tasksService.updateStatus(id, body.status);
//     } catch (error) {
//       throw new HttpException(
//         error.message || 'Erro ao atualizar status',
//         HttpStatus.BAD_REQUEST,
//       );
//     }
//   }

//   @Post()
//   @UseInterceptors(FilesInterceptor('files')) // Remove o limite ou aumenta para 10
//   create(@UploadedFiles() files: Express.Multer.File[], @Body() body: any) {
//     console.log('=== 📥 REQUISIÇÃO RECEBIDA NO BACKEND ===');
//     console.log('📁 Arquivos recebidos:', files);
//     console.log('📊 Número de arquivos:', files?.length || 0);
//     console.log('📝 Dados do body:', body);

//     // Debug detalhado dos arquivos
//     if (files && files.length > 0) {
//       files.forEach((file, index) => {
//         console.log(`📄 Arquivo ${index + 1}:`);
//         console.log(`   Nome: ${file.originalname}`);
//         console.log(`   Tamanho: ${file.size} bytes`);
//         console.log(`   Tipo: ${file.mimetype}`);
//         console.log(
//           `   Buffer: ${file.buffer ? `${file.buffer.length} bytes` : 'NULO'}`,
//         );
//       });
//     } else {
//       console.log('❌ NENHUM ARQUIVO RECEBIDO');
//     }

//     // Organizar os arquivos
//     const fileMap: {
//       image?: Express.Multer.File[];
//       audio?: Express.Multer.File[];
//     } = {}; // <-- AGORA É ARRAY

//     if (files && files.length > 0) {
//       files.forEach((file) => {
//         if (file.mimetype.startsWith('image/')) {
//           fileMap.image = [file]; // <-- transforma em array
//           console.log('🖼️ Imagem identificada:', file.originalname);
//         } else if (file.mimetype.startsWith('audio/')) {
//           fileMap.audio = [file]; // <-- transforma em array
//           console.log('🎵 Áudio identificado:', file.originalname);
//         } else {
//           console.log('❓ Tipo de arquivo desconhecido:', file.mimetype);
//         }
//       });
//     }

//     console.log('🗂️ FileMap final:', fileMap);
//     console.log('=== 🏁 FIM DA REQUISIÇÃO ===');

//     return this.tasksService.create(body, fileMap);
//   }

//   @Get(':id')
//   findOne(@Param('id') id: string) {
//     return this.tasksService.findOne(id);
//   }

//   // @Get()
//   // findAll() {
//   //   return this.tasksService.findAll();
//   // }

//   @Get()
//   async findAllComplete(
//     @Query('page') page: number = 1,
//     @Query('limit') limit: number = 10,
//     @Query('status') status?: string,
//     @Query('assignedTo') assignedToId?: string,
//     @Query('search') search?: string,
//   ) {
//     return this.tasksService.findAllPaginated({
//       page: Number(page),
//       limit: Number(limit),
//       status,
//       assignedToId,
//       search,
//     });
//   }

//   @Get('recent')
//   async findRecent(@Query('limit') limit: number = 5) {
//     return this.tasksService.findRecent(Number(limit));
//   }

//   @Get('status/:status')
//   async findByStatus(
//     @Param('status') status: string,
//     @Query('limit') limit?: number,
//   ) {
//     return this.tasksService.findByStatus(
//       status,
//       limit ? Number(limit) : undefined,
//     );
//   }

//   @Get('urgent')
//   async findUrgent(@Query('days') days: number = 7) {
//     return this.tasksService.findUrgent(Number(days));
//   }

//   @Get('test-bucket')
//   async testBucket() {
//     const { data, error } = await this.supabaseService
//       .getClient()
//       .storage.listBuckets();
//     return { buckets: data?.map((b) => b.name), error };
//   }

//   @Put(':id')
//   async update(@Param('id') id: string, @Body() body: any) {
//     try {
//       return await this.tasksService.update(id, body);
//     } catch (error) {
//       throw new HttpException(
//         error.message || 'Erro ao atualizar tarefa',
//         HttpStatus.BAD_REQUEST,
//       );
//     }
//   }

//   @Delete(':id')
//   remove(@Param('id') id: string) {
//     return this.tasksService.remove(id);
//   }
// }

// tasks.controller.ts (versão corrigida)
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { SupabaseService } from 'src/supabase/supabase.service';
import { TasksService } from './tasks.service';

@Controller('tasks')
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly supabaseService: SupabaseService,
  ) {}

  // Atualizar status
  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    try {
      return await this.tasksService.updateStatus(id, body.status);
    } catch (error) {
      throw new HttpException(
        error.message || 'Erro ao atualizar status',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // Criar task
  @Post()
  @UseInterceptors(FilesInterceptor('files'))
  create(@UploadedFiles() files: Express.Multer.File[], @Body() body: any) {
    console.log('=== 📥 REQUISIÇÃO RECEBIDA NO BACKEND ===');
    
    // Organizar os arquivos
    const fileMap: {
      image?: Express.Multer.File[];
      audio?: Express.Multer.File[];
    } = {};

    if (files && files.length > 0) {
      files.forEach((file) => {
        if (file.mimetype.startsWith('image/')) {
          fileMap.image = [file];
        } else if (file.mimetype.startsWith('audio/')) {
          fileMap.audio = [file];
        }
      });
    }

    return this.tasksService.create(body, fileMap);
  }

  // 🔥 CORREÇÃO: Método único para buscar tasks
  @Get()
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('status') status?: string,
    @Query('assignedTo') assignedToId?: string,
    @Query('search') search?: string,
  ) {
    // Se tem parâmetros de paginação/filtro, usa findAllPaginated
    if (page || limit || status || assignedToId || search) {
      return this.tasksService.findAllPaginated({
        page: Number(page),
        limit: Number(limit),
        status,
        assignedToId,
        search,
      });
    }
    
    // Se não tem parâmetros, retorna todas
    return this.tasksService.findAll();
  }

  // 🔥 NOVA ROTA: Tarefas atrasadas
  @Get('overdue')
  async findOverdue() {
    return this.tasksService.findOverdue();
  }

  // Tarefas por status
  @Get('status/:status')
  async findByStatus(
    @Param('status') status: string,
    @Query('limit') limit?: number,
  ) {
    return this.tasksService.findByStatus(
      status,
      limit ? Number(limit) : undefined,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    try {
      return await this.tasksService.update(id, body);
    } catch (error) {
      throw new HttpException(
        error.message || 'Erro ao atualizar tarefa',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(id);
  }
}
