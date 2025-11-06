// supabase.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

type BucketType = 'image' | 'audio';

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient;           // service_role (upload/delete)
  private supabasePublic: SupabaseClient;     // anon key (getPublicUrl)

  private readonly BUCKETS = {
    image: 'task-images',
    audio: 'task-audio',
  };

  constructor(private configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL');
    const supabaseKey = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY');
    const anonKey = this.configService.get<string>('SUPABASE_ANON_KEY');

    // Validação correta
    if (!supabaseUrl || !supabaseKey || !anonKey) {
      throw new Error('Supabase URL, SERVICE_ROLE_KEY e ANON_KEY devem ser fornecidos');
    }

    // Cliente com service_role (para upload/delete)
    this.supabase = createClient(supabaseUrl, supabaseKey);

    // Cliente com anon key (para gerar URL pública)
    this.supabasePublic = createClient(supabaseUrl, anonKey);

    console.log('Supabase clients criados com sucesso');

    this.ensureBucketsExist().catch(console.error);
  }

  getClient(): SupabaseClient {
    return this.supabase;
  }

async uploadFile(
  file: Express.Multer.File,
  path: string,
  type: BucketType,
): Promise<string> {
  const bucket = this.BUCKETS[type];

  // 1. UPLOAD
  const { error: uploadError } = await this.supabase.storage
    .from(bucket)
    .upload(path, file.buffer, {
      contentType: file.mimetype,
      upsert: true,
    });

  if (uploadError) {
    console.error('UPLOAD ERROR:', uploadError);
    throw new BadRequestException(`Upload falhou: ${uploadError.message}`);
  }

  // 2. GERAR URL ASSINADA (FUNCIONA NO NAVEGADOR)
  const { data, error: signedError } = await this.supabase.storage
    .from(bucket)
    .createSignedUrl(path, 60 * 60 * 24 * 7); // 7 dias

  if (signedError) {
    console.error('ERRO AO GERAR URL ASSINADA:', signedError);
    throw new BadRequestException(`Falha ao gerar URL: ${signedError.message}`);
  }

  console.log('URL ASSINADA GERADA:', data.signedUrl);
  return data.signedUrl; // ← URL com ?token=...
}

  async deleteFile(path: string, type: BucketType): Promise<void> {
    const bucket = this.BUCKETS[type];

    const { error } = await this.supabase.storage.from(bucket).remove([path]);

    if (error) {
      console.error('Delete error:', error);
      throw new BadRequestException(`Falha ao deletar: ${error.message}`);
    }
  }

  async testConnection(): Promise<boolean> {
    const { data, error } = await this.supabase.storage.listBuckets();
    return !error;
  }

  async ensureBucketsExist(): Promise<void> {
  const required = ['task-images', 'task-audio'];
  const { data: buckets, error } = await this.supabase.storage.listBuckets();

  if (error || !buckets) {
    console.error('Erro ao listar buckets:', error);
    return;
  }

  const existing = buckets.map(b => b.name);

  for (const name of required) {
    if (!existing.includes(name)) {
      const { error: createError } = await this.supabase.storage.createBucket(name, {
        public: true,
        fileSizeLimit: 52428800,
      });
      if (createError) console.error(`Erro ao criar ${name}:`, createError);
      else console.log(`Bucket criado: ${name}`);
    } else {
      console.log(`Bucket já existe: ${name}`);
    }
  }
}

  extractPathFromUrl(url: string): { path: string; type: BucketType } {
    const parts = url.split('/');
    const bucketIndex = parts.findIndex((p) =>
      p.startsWith('task-images') || p.startsWith('task-audio'),
    );

    if (bucketIndex === -1) {
      throw new BadRequestException('URL do Supabase inválida');
    }

    const bucketName = parts[bucketIndex].split('?')[0];
    const pathParts = parts.slice(bucketIndex + 1);
    const path = pathParts.join('/');

    const type: BucketType = bucketName === 'task-images' ? 'image' : 'audio';
    return { path, type };
  }
}