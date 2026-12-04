export interface BolsinDTO {
  numeroBolsin: number;
  numeroPrecinto: number;
  cmDestinoNombre: string;
  cmOrigenNombre: string;
  latitud: number | null;
  longitud: number | null;
  fechaHoraActualizacion: string | null;
}

export interface ConsultaSeguimientoResponse {
  nombreCMUsuarioLogueado: string | null;
  nombreUsuarioLogueado: string | null;
  bolsines: BolsinDTO[] | null;
  mensaje: string | null;
}

export interface ConfirmarEmailRequest {
  confirma: boolean;
}

export interface UsuarioDemoDTO {
  username: string;
  nombre: string;
  apellido: string;
  rolNombre: string;
  rolDescripcion: string;
  cmCodigo: string;
  cmNombre: string;
}

export type SenalGpsFiltro = 'todos' | 'con-gps' | 'sin-gps';

export interface FiltrosSeguimiento {
  precinto: string;
  cmDestino: string;
  senalGps: SenalGpsFiltro;
  fechaActualizacion: string;
}

export interface ToastNotificacion {
  id: number;
  tipo: 'exito' | 'error' | 'info';
  mensaje: string;
}

export type EstadoSheetMovil = 'minima' | 'media' | 'expandida';
