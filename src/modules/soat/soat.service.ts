import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

export interface SoatData {
  placa: string;
  nombre_compania: string;
  fecha_inicio: string;
  fecha_fin: string;
  estado: 'ACTIVO' | 'VENCIDO';
  numero_poliza: string;
}

export interface SoatResponse {
  success: boolean;
  message: string;
  data: SoatData | null;
}

@Injectable()
export class SoatService {
  private readonly logger = new Logger(SoatService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async consultar(placa: string): Promise<SoatResponse> {
    const apiKey = this.configService.get<string>('API_PE');
    const url = 'https://api.json.pe/api/soat';

    this.logger.log(`Consultando SOAT para placa ${placa}`);

    try {
      const response = await firstValueFrom(
        this.httpService.post(
          url,
          { placa },
          {
            headers: { Authorization: `Bearer ${apiKey}` },
          },
        ),
      );

      const body = response.data;

      if (!body || typeof body !== 'object') {
        return {
          success: false,
          message: 'Error al consultar SOAT',
          data: null,
        };
      }

      return {
        success: body.success !== false,
        message: body.message || '',
        data: body.data && typeof body.data === 'object' ? body.data : null,
      };
    } catch {
      this.logger.error(`Error consultando SOAT para placa ${placa}`);

      return {
        success: false,
        message: 'Error al consultar SOAT',
        data: null,
      };
    }
  }
}
