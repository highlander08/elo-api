import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { ProfessionalsService } from './professionals.service';
import { Professional } from './entities/professional.entity';
import { CreateProfessionalDto } from './dto/create-professional.dto';
import { UpdateProfessionalDto } from './dto/update-professional.dto';
import type { Task } from 'src/tasks/entities/task.entity';

describe('ProfessionalsService', () => {
  let service: ProfessionalsService;
  let repository: Repository<Professional>;

  // Mock simplificado da Task sem a relação circular para evitar problemas de tipo
  const createMockTask = (overrides?: Partial<Task>): Task => {
    const baseTask: Task = {
      id: 'task-1',
      title: 'Test Task',
      description: 'Test Description',
      status: 'A Fazer',
      dueDate: new Date('2023-12-31'),
      assignedTo: {} as Professional,
      assignedToId: '1',
      imageUrl: 'https://example.com/image.jpg',
      audioUrl: 'https://example.com/audio.mp3',
      routes: [
        { name: 'Route 1', address: 'Address 1' },
        { name: 'Route 2', address: 'Address 2' },
      ],
      createdAt: new Date('2023-01-01'),
      updatedAt: new Date('2023-01-02'),
    };
    return { ...baseTask, ...overrides } as Task;
  };

  const createMockProfessional = (
    overrides?: Partial<Professional>,
  ): Professional => {
    const baseProfessional: Professional = {
      id: '1',
      name: 'John Doe',
      role: 'Developer',
      contact: '123456789',
      tasks: [],
      createdAt: new Date('2023-01-01'),
      updatedAt: new Date('2023-01-02'),
    };

    const professional = { ...baseProfessional, ...overrides } as Professional;

    // Se houver tasks, configurar a relação bidirecional
    if (professional.tasks && professional.tasks.length > 0) {
      professional.tasks = professional.tasks.map((task) => ({
        ...task,
        assignedTo: professional,
      }));
    }

    return professional;
  };

  // Mocks específicos
  const mockTask = createMockTask();
  const mockProfessional = createMockProfessional({
    tasks: [mockTask],
  });

  const mockProfessionalWithMultipleTasks = createMockProfessional({
    id: '3',
    name: 'Bob Smith',
    role: 'Manager',
    contact: '555555555',
    tasks: [
      createMockTask({ id: 'task-1', title: 'Task 1' }),
      createMockTask({ id: 'task-2', title: 'Task 2', status: 'Em Progresso' }),
      createMockTask({ id: 'task-3', title: 'Task 3', status: 'Concluído' }),
    ],
  });

  const mockProfessionalWithoutContact = createMockProfessional({
    id: '2',
    name: 'Jane Doe',
    role: 'Designer',
    contact: undefined,
    tasks: [],
  });

  const mockProfessionalWithUnassignedTasks = createMockProfessional({
    id: '4',
    name: 'Unassigned Professional',
    role: 'Tester',
    contact: '444444444',
    tasks: [],
  });

  const mockCreateProfessionalDto: CreateProfessionalDto = {
    name: 'John Doe',
    role: 'Developer',
    contact: '123456789',
  };

  const mockUpdateProfessionalDto: UpdateProfessionalDto = {
    name: 'Jane Doe',
    role: 'Senior Developer',
    contact: '987654321',
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfessionalsService,
        {
          provide: getRepositoryToken(Professional),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ProfessionalsService>(ProfessionalsService);
    repository = module.get<Repository<Professional>>(
      getRepositoryToken(Professional),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a professional successfully', async () => {
      const professionalWithoutTasks = createMockProfessional({ tasks: [] });
      mockRepository.create.mockReturnValue(professionalWithoutTasks);
      mockRepository.save.mockResolvedValue(professionalWithoutTasks);

      const result = await service.create(mockCreateProfessionalDto);

      expect(repository.create).toHaveBeenCalledWith(mockCreateProfessionalDto);
      expect(repository.save).toHaveBeenCalledWith(professionalWithoutTasks);
      expect(result).toEqual(professionalWithoutTasks);
      expect(result.tasks).toBeDefined();
      expect(result.createdAt).toBeDefined();
      expect(result.updatedAt).toBeDefined();
    });

    it('should create a professional without contact field', async () => {
      const createDtoWithoutContact: CreateProfessionalDto = {
        name: 'Jane Doe',
        role: 'Designer',
      };

      const professionalWithoutContactAndTasks = createMockProfessional({
        contact: undefined,
        tasks: [],
      });

      mockRepository.create.mockReturnValue(professionalWithoutContactAndTasks);
      mockRepository.save.mockResolvedValue(professionalWithoutContactAndTasks);

      const result = await service.create(createDtoWithoutContact);

      expect(repository.create).toHaveBeenCalledWith(createDtoWithoutContact);
      expect(result).toEqual(professionalWithoutContactAndTasks);
      expect(result.contact).toBeUndefined();
      expect(result.tasks).toEqual([]);
    });

    it('should handle errors during creation', async () => {
      const error = new Error('Database error');
      const professionalWithoutTasks = createMockProfessional({ tasks: [] });
      mockRepository.create.mockReturnValue(professionalWithoutTasks);
      mockRepository.save.mockRejectedValue(error);

      await expect(service.create(mockCreateProfessionalDto)).rejects.toThrow(
        error,
      );
    });
  });

  describe('findAll', () => {
    it('should return an array of professionals ordered by name', async () => {
      const professionals = [mockProfessional, mockProfessionalWithoutContact];
      mockRepository.find.mockResolvedValue(professionals);

      const result = await service.findAll();

      expect(repository.find).toHaveBeenCalledWith({
        order: { name: 'ASC' },
      });
      expect(result).toEqual(professionals);
      expect(result).toHaveLength(2);
      expect(result[0].tasks).toBeDefined();
    });

    it('should return empty array when no professionals exist', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });

    it('should return professionals with tasks relation including all task fields', async () => {
      const professionals = [mockProfessional];
      mockRepository.find.mockResolvedValue(professionals);

      const result = await service.findAll();

      expect(result[0].tasks).toBeDefined();
      expect(result[0].tasks).toHaveLength(1);

      const task = result[0].tasks[0];
      expect(task.title).toBe('Test Task');
      expect(task.description).toBe('Test Description');
      expect(task.status).toBe('A Fazer');
      expect(task.dueDate).toBeDefined();
      expect(task.assignedToId).toBe('1');
      expect(task.imageUrl).toBe('https://example.com/image.jpg');
      expect(task.audioUrl).toBe('https://example.com/audio.mp3');
      expect(task.routes).toEqual([
        { name: 'Route 1', address: 'Address 1' },
        { name: 'Route 2', address: 'Address 2' },
      ]);
    });

    it('should return professional with multiple tasks', async () => {
      const professionals = [mockProfessionalWithMultipleTasks];
      mockRepository.find.mockResolvedValue(professionals);

      const result = await service.findAll();

      expect(result[0].tasks).toHaveLength(3);
      expect(result[0].tasks[0].title).toBe('Task 1');
      expect(result[0].tasks[1].status).toBe('Em Progresso');
      expect(result[0].tasks[2].status).toBe('Concluído');
    });
  });

  describe('findOne', () => {
    it('should return a professional when found', async () => {
      mockRepository.findOne.mockResolvedValue(mockProfessional);

      const result = await service.findOne('1');

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(result).toEqual(mockProfessional);
      expect(result.tasks).toBeDefined();
    });

    it('should return a professional with empty tasks array', async () => {
      mockRepository.findOne.mockResolvedValue(mockProfessionalWithoutContact);

      const result = await service.findOne('2');

      expect(result).toEqual(mockProfessionalWithoutContact);
      expect(result.tasks).toEqual([]);
      expect(result.contact).toBeUndefined();
    });

    it('should return a professional with task relations containing all fields', async () => {
      mockRepository.findOne.mockResolvedValue(mockProfessional);

      const result = await service.findOne('1');

      const task = result.tasks[0];
      expect(task.id).toBe('task-1');
      expect(task.title).toBe('Test Task');
      expect(task.description).toBe('Test Description');
      expect(task.status).toBe('A Fazer');
      expect(task.dueDate).toEqual(new Date('2023-12-31'));
      expect(task.assignedToId).toBe('1');
      expect(task.imageUrl).toBe('https://example.com/image.jpg');
      expect(task.audioUrl).toBe('https://example.com/audio.mp3');
      expect(task.routes).toHaveLength(2);
      expect(task.createdAt).toBeDefined();
      expect(task.updatedAt).toBeDefined();
      expect(task.assignedTo).toBeDefined(); // Agora assignedTo está definido
    });

    it('should throw NotFoundException when professional not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('999')).rejects.toThrow(NotFoundException);
      await expect(service.findOne('999')).rejects.toThrow(
        'Professional with ID 999 not found',
      );
    });
  });

  describe('update', () => {
    it('should update a professional successfully and preserve task relations', async () => {
      const updatedProfessional = createMockProfessional({
        ...mockUpdateProfessionalDto,
        updatedAt: new Date('2023-01-03'),
        tasks: mockProfessional.tasks,
      });

      jest.spyOn(service, 'findOne').mockResolvedValue(mockProfessional);
      mockRepository.save.mockResolvedValue(updatedProfessional);

      const result = await service.update('1', mockUpdateProfessionalDto);

      expect(service.findOne).toHaveBeenCalledWith('1');
      expect(repository.save).toHaveBeenCalledWith({
        ...mockProfessional,
        ...mockUpdateProfessionalDto,
      });
      expect(result).toEqual(updatedProfessional);
      expect(result.tasks).toBeDefined();
      expect(result.tasks[0].assignedToId).toBe('1');
    });

   

    

    it('should throw NotFoundException when trying to update non-existent professional', async () => {
      jest.spyOn(service, 'findOne').mockRejectedValue(new NotFoundException());

      await expect(
        service.update('999', mockUpdateProfessionalDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove a professional successfully', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(mockProfessional);
      mockRepository.remove.mockResolvedValue(undefined);

      await service.remove('1');

      expect(service.findOne).toHaveBeenCalledWith('1');
      expect(repository.remove).toHaveBeenCalledWith(mockProfessional);
    });

    it('should remove a professional with tasks relation', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue(mockProfessional);
      mockRepository.remove.mockResolvedValue(undefined);

      await service.remove('1');

      expect(repository.remove).toHaveBeenCalledWith(mockProfessional);
    });

    it('should remove a professional without tasks', async () => {
      jest
        .spyOn(service, 'findOne')
        .mockResolvedValue(mockProfessionalWithoutContact);
      mockRepository.remove.mockResolvedValue(undefined);

      await service.remove('2');

      expect(repository.remove).toHaveBeenCalledWith(
        mockProfessionalWithoutContact,
      );
    });

    it('should throw NotFoundException when trying to remove non-existent professional', async () => {
      jest.spyOn(service, 'findOne').mockRejectedValue(new NotFoundException());

      await expect(service.remove('999')).rejects.toThrow(NotFoundException);
    });
  });

  // Testes específicos para a relação com Task
  describe('task relation specific tests', () => {
    it('should handle professional with tasks that have media files', async () => {
      const professionalWithMediaTasks = createMockProfessional({
        tasks: [
          createMockTask({
            imageUrl: 'https://example.com/photo.jpg',
            audioUrl: 'https://example.com/recording.mp3',
          }),
        ],
      });

      mockRepository.findOne.mockResolvedValue(professionalWithMediaTasks);

      const result = await service.findOne('1');

      expect(result.tasks[0].imageUrl).toBe('https://example.com/photo.jpg');
      expect(result.tasks[0].audioUrl).toBe(
        'https://example.com/recording.mp3',
      );
    });

    it('should handle professional with tasks that have routes data', async () => {
      const professionalWithRouteTasks = createMockProfessional({
        tasks: [
          createMockTask({
            routes: [
              { name: 'Client A', address: '123 Main St' },
              { name: 'Client B', address: '456 Oak Ave' },
              { name: 'Client C', address: '789 Pine Rd' },
            ],
          }),
        ],
      });

      mockRepository.findOne.mockResolvedValue(professionalWithRouteTasks);

      const result = await service.findOne('1');

      expect(result.tasks[0].routes).toHaveLength(3);
      expect(result.tasks[0].routes[0].name).toBe('Client A');
      expect(result.tasks[0].routes[2].address).toBe('789 Pine Rd');
    });

    it('should handle professional with tasks in different statuses', async () => {
      const professionalWithMixedStatusTasks = createMockProfessional({
        tasks: [
          createMockTask({ id: '1', status: 'A Fazer' }),
          createMockTask({ id: '2', status: 'Em Progresso' }),
          createMockTask({ id: '3', status: 'Concluído' }),
          createMockTask({ id: '4', status: 'Cancelada' }),
        ],
      });

      mockRepository.find.mockResolvedValue([professionalWithMixedStatusTasks]);

      const result = await service.findAll();

      expect(result[0].tasks).toHaveLength(4);
      const statuses = result[0].tasks.map((task) => task.status);
      expect(statuses).toContain('A Fazer');
      expect(statuses).toContain('Em Progresso');
      expect(statuses).toContain('Concluído');
      expect(statuses).toContain('Cancelada');
    });
  });
});
