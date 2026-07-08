import { Test, TestingModule } from '@nestjs/testing';
import { ReservasController } from './reservas.controller';
import { ReservasService } from './reservas.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { AuthUser } from '../../../common/interfaces/auth-user.interface';
import { OptimisticLockVersionMismatchError } from 'typeorm';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../../common/guards/permissions.guard';

describe('ReservasController', () => {
  let controller: ReservasController;
  let service: ReservasService;

  const mockReservasService = {
    create: jest.fn(),
    cancelar: jest.fn(),
  };

  const mockUser: AuthUser = {
    id: 'user-id',
    email: 'client@example.com',
    role: 'CLIENTE',
    empresa_id: 'empresa-id',
    sucursal_id: 'sucursal-id',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReservasController],
      providers: [
        {
          provide: ReservasService,
          useValue: mockReservasService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(PermissionsGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ReservasController>(ReservasController);
    service = module.get<ReservasService>(ReservasService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a reservation successfully', async () => {
    const dto: CreateReservaDto = {
      vehiculo_id: 'vehiculo-uuid',
      fecha_inicio_programada: new Date(),
      fecha_fin_programada: new Date(),
      sucursal_recojo_id: 'sucursal-recojo-uuid',
      sucursal_devolucion_id: 'sucursal-devolucion-uuid',
    };
    const mockResResult = { id: 'reserva-uuid', ...dto };
    mockReservasService.create.mockResolvedValue(mockResResult);

    const result = await controller.create(dto, mockUser);
    expect(result).toEqual(
      expect.objectContaining({
        status: 201,
        message: 'Reserva creada correctamente',
        data: mockResResult,
      }),
    );
  });

  it('should bubble up OptimisticLockVersionMismatchError if service throws one', async () => {
    const dto: CreateReservaDto = {
      vehiculo_id: 'vehiculo-uuid',
      fecha_inicio_programada: new Date(),
      fecha_fin_programada: new Date(),
      sucursal_recojo_id: 'sucursal-recojo-uuid',
      sucursal_devolucion_id: 'sucursal-devolucion-uuid',
    };
    const error = new OptimisticLockVersionMismatchError('Reserva', [{ value: 1 }]);
    mockReservasService.create.mockRejectedValue(error);

    await expect(controller.create(dto, mockUser)).rejects.toThrow(
      OptimisticLockVersionMismatchError,
    );
  });
});
