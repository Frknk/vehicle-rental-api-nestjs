# Vehicle Rental API

Backend del sistema de gestión de alquiler de vehículos. Construido con **NestJS 11**, **TypeORM** y **MSSQL**, con autenticación JWT y un sistema RBAC (Roles, Perfiles, Permisos).

## Tecnologías

- [NestJS](https://nestjs.com/) 11 — Framework Node.js progresivo
- [TypeORM](https://typeorm.io/) + MSSQL — ORM y base de datos
- [Passport](http://www.passportjs.org/) + JWT — Autenticación
- RBAC — Control de acceso basado en roles, perfiles y permisos
- [class-validator](https://github.com/typestack/class-validator) / [class-transformer](https://github.com/typestack/class-transformer) — Validación y transformación de DTOs
- [Tesseract.js](https://tesseract.projectnaptha.com/) — OCR para documentos
- [date-fns](https://date-fns.org/) — Manejo de fechas (zona horaria Perú)

## Arquitectura

El proyecto sigue un **patrón de dos capas**:

```
src/
├── common/                  # Cross-cutting: guards, decorators, pipes, filtros, interceptors
├── database/entities/       # Entidades TypeORM
├── database/enums/          # Enums compartidos
└── modules/
    ├── api/<feature>/       # Controladores + Servicios (lógica de negocio)
    └── database/            # Módulos TypeORM + Repositorios (acceso a datos)
```

Cada funcionalidad tiene un módulo de API y un módulo de base de datos, separando claramente la lógica de negocio del acceso a datos.

### Seguridad

- **JwtAuthGuard** global — todas las rutas requieren autenticación por defecto
- **PermissionsGuard** global — control de acceso por permiso
- Decorador `@Public()` para rutas públicas
- Decorador `@Requiere()` para requerir permisos específicos

### Seed automático

Al iniciar la aplicación, se ejecutan seeds para:
- Roles (`SUPER_ADMIN`, `ADMIN`, `EMPLEADO`)
- Permisos por módulo
- Categorías de vehículo por defecto
- Servicios adicionales por defecto

## Módulos del sistema

| Módulo | Descripción |
|--------|-------------|
| **Auth** | Login, registro, JWT strategy |
| **Users** | CRUD de usuarios, asignación de roles y sucursales |
| **Roles** | Gestión de roles del sistema |
| **Perfiles** | Perfiles de usuario |
| **Permisos** | Permisos granulares con ámbito por módulo |
| **Módulos** | Módulos del sistema para scoping de permisos |
| **Empresas** | Gestión de empresas (multi-tenant) |
| **Sucursales** | Sucursales por empresa |
| **Vehículos** | Catálogo de vehículos con fotos y estado operativo |
| **Categorías Vehículos** | Categorías (SUV, Sedán, etc.) |
| **Reservas** | Reservas con conductores adicionales y servicios extra |
| **Alquileres** | Alquileres activos con historial de estados |
| **Contratos Alquiler** | Contratos asociados a alquileres |
| **Entregas** | Entrega de vehículos con fotos |
| **Devoluciones** | Devolución de vehículos con fotos |
| **Pagos** | Registro de pagos |
| **Cargos Adicionales** | Cargos extras (penalidades, recargos) |
| **Liquidaciones** | Liquidación final del alquiler |
| **Incidencias** | Reporte de incidencias con fotos |
| **Calificaciones** | Calificaciones de alquileres |
| **Clientes Bloqueados** | Gestión de clientes bloqueados |
| **Documentos Usuario** | Carga y validación de documentos (con OCR) |
| **Servicios Adicionales** | Servicios extra (GPS, seguro, etc.) |
| **Tareas Operativas** | Tareas de mantenimiento de vehículos |
| **Dashboard** | Datos agregados y reportes |
| **Uploads** | Subida de archivos |
| **Historial Estados** | Historial de cambios de estado (alquileres, reservas, vehículos) |

## Requisitos previos

- Node.js >= 18
- SQL Server (local o remoto)
- npm >= 9

## Variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
DB_HOST=localhost
DB_PORT=1433
DB_USER=sa
DB_PASSWORD=your_password
DB_DATABASE=vehicle_rental
JWT_SECRET=your_jwt_secret
JWT_EXPIRES=1d
```

## Instalación

```bash
cd back-nest
npm install
```

## Ejecución

```bash
# Desarrollo con watch mode
npm run start:dev

# Producción
npm run build
npm run start:prod
```

## Tests

```bash
# Tests unitarios
npm run test

# Tests e2e
npm run test:e2e
```

## Linter y formato

```bash
npm run lint
npm run format
```
