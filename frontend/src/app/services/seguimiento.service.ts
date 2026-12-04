import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  ConsultaSeguimientoResponse,
  ConfirmarEmailRequest,
  UsuarioDemoDTO
} from '../models/bolsin.model';

@Injectable({
  providedIn: 'root'
})
export class SeguimientoService {

  private readonly API_URL = '/api/seguimiento';
  private readonly DEMO_API_URL = '/api/demo';

  constructor(private http: HttpClient) {}

  iniciarConsulta(): Observable<ConsultaSeguimientoResponse> {
    return this.http.get<ConsultaSeguimientoResponse>(`${this.API_URL}/iniciar`);
  }

  seleccionarBolsin(numeroBolsin: number): Observable<ConsultaSeguimientoResponse> {
    return this.http.post<ConsultaSeguimientoResponse>(
      `${this.API_URL}/seleccionar/${numeroBolsin}`, {}
    );
  }

  confirmarEmail(numeroBolsin: number, confirma: boolean): Observable<ConsultaSeguimientoResponse> {
    const body: ConfirmarEmailRequest = { confirma };
    return this.http.post<ConsultaSeguimientoResponse>(
      `${this.API_URL}/confirmar-email/${numeroBolsin}`, body
    );
  }

  obtenerUsuariosDemo(): Observable<UsuarioDemoDTO[]> {
    return this.http.get<UsuarioDemoDTO[]>(`${this.DEMO_API_URL}/usuarios`).pipe(
      catchError((err: HttpErrorResponse) =>
        throwError(() => new Error(
          err.error && typeof err.error === 'string'
            ? err.error
            : 'No se pudo obtener la lista de usuarios de demostración.'
        ))
      )
    );
  }

  obtenerSesionActual(): Observable<UsuarioDemoDTO | null> {
    return this.http.get<UsuarioDemoDTO | null>(`${this.DEMO_API_URL}/sesion`).pipe(
      catchError((err: HttpErrorResponse) =>
        throwError(() => new Error(
          err.error && typeof err.error === 'string'
            ? err.error
            : 'No se pudo consultar la sesión activa del usuario.'
        ))
      )
    );
  }

  cambiarUsuarioDemo(username: string): Observable<UsuarioDemoDTO> {
    return this.http.post<UsuarioDemoDTO>(
      `${this.DEMO_API_URL}/login/${encodeURIComponent(username)}`, {}
    ).pipe(
      catchError((err: HttpErrorResponse) =>
        throwError(() => new Error(
          err.error && typeof err.error === 'string'
            ? err.error
            : `No se pudo cambiar al usuario "${username}".`
        ))
      )
    );
  }
}
