import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  NgZone,
  OnDestroy,
  OnInit,
  ViewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SeguimientoService } from '../../services/seguimiento.service';
import {
  BolsinDTO,
  ConsultaSeguimientoResponse,
  EstadoSheetMovil,
  FiltrosSeguimiento,
  ToastNotificacion,
  UsuarioDemoDTO
} from '../../models/bolsin.model';
import { HeaderGlassComponent } from './subcomponents/header-glass/header-glass.component';
import { SidebarPanelComponent } from './subcomponents/sidebar-panel/sidebar-panel.component';
import { BolsinDetailComponent } from './subcomponents/bolsin-detail/bolsin-detail.component';
import * as L from 'leaflet';

const FILTROS_INICIALES: FiltrosSeguimiento = {
  precinto: '',
  cmDestino: '',
  senalGps: 'todos',
  fechaActualizacion: ''
};

const STORAGE_KEY_TEMA = 'ppai-cu36-tema';

const TILE_OSM_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_OSM_ATTRIBUTION = '© OpenStreetMap contributors';

const MAX_TOASTS = 3;
const DURACION_TOAST_MS: Record<ToastNotificacion['tipo'], number> = {
  exito: 5000,
  info: 5000,
  error: 8000
};

interface ItemLeyendaEstado {
  clave: string;
  etiqueta: string;
  colorCss: string;
}

interface ToastEstadoTimer {
  timerId: ReturnType<typeof setTimeout> | null;
  restanteMs: number;
  iniciadoEn: number;
  pausado: boolean;
}

@Component({
  selector: 'app-seguimiento',
  standalone: true,
  imports: [
    CommonModule,
    HeaderGlassComponent,
    SidebarPanelComponent,
    BolsinDetailComponent
  ],
  templateUrl: './seguimiento.component.html',
  styleUrl: './seguimiento.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SeguimientoComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(HeaderGlassComponent) private headerGlass?: HeaderGlassComponent;
  @ViewChild(SidebarPanelComponent) private sidebarPanel?: SidebarPanelComponent;

  nombreCMUsuarioLogueado: string = '';
  nombreUsuarioLogueado: string = '';
  posicionBolsin: BolsinDTO[] = [];
  bolsinSeleccionado: BolsinDTO | null = null;
  realizacionExitosaDelCU: string = '';

  cargando: boolean = false;
  error: string = '';
  mensajeSinBolsines: string = '';
  confirmacionEmail: boolean = false;

  // Estado de sesión demo y UI (fuera del diagrama de secuencia)
  usuariosDemo: UsuarioDemoDTO[] = [];
  usuarioActual: UsuarioDemoDTO | null = null;
  cambiandoUsuario: boolean = false;
  panelColapsado: boolean = false;
  mostrarDetalle: boolean = false;
  temaOscuro: boolean = false;
  sheetEstadoMovil: EstadoSheetMovil = 'media';
  filtros: FiltrosSeguimiento = { ...FILTROS_INICIALES };
  toasts: ToastNotificacion[] = [];

  // Leyenda escalable para futuros estados de bolsín
  readonly estadosLeyenda: readonly ItemLeyendaEstado[] = [
    {
      clave: 'enviado',
      etiqueta: 'Enviado',
      colorCss: 'var(--lg-status-enviado-dot)'
    }
  ];

  private mapa: L.Map | null = null;
  private markersPorBolsin = new Map<number, L.Marker>();
  private resizeObserver: ResizeObserver | null = null;
  private siguienteToastId = 1;
  private toastTimers = new Map<number, ToastEstadoTimer>();

  constructor(
    private seguimientoService: SeguimientoService,
    private zone: NgZone,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.inicializarTema();
    this.cargarContextoDemo();
    this.opcionConsultarSeguimiento();
  }

  ngAfterViewInit(): void {
    this.inicializarMapa();
    if (this.posicionBolsin.length > 0) {
      this.actualizarMarcadores();
    }
  }

  ngOnDestroy(): void {
    this.limpiarTodosLosToasts();
    this.resizeObserver?.disconnect();
    if (this.mapa) {
      this.mapa.remove();
      this.mapa = null;
    }
  }

  // =========================================================================
  // Métodos del diagrama de secuencia CU36 (intactos)
  // =========================================================================

  opcionConsultarSeguimiento(): void {
    this.habilitarVentana();

    this.seguimientoService.iniciarConsulta().subscribe({
      next: (response: ConsultaSeguimientoResponse) => {
        this.cargando = false;
        this.mostrarCMUsuarioLogueado(response.nombreCMUsuarioLogueado ?? '');
        this.mostrarNombreUsuarioLogueado(response.nombreUsuarioLogueado ?? '');
        if (response.mensaje && (!response.bolsines || response.bolsines.length === 0)) {
          // Caso A1: el mensaje queda en el estado vacío del panel lateral, sin toast de error
          this.mensajeSinBolsines = response.mensaje;
          this.limpiarMarcadores();
          this.cdr.markForCheck();
          return;
        }
        this.mostrarPosicionBolsin(response.bolsines ?? []);
        this.solicitarSeleccionBolsin();
      },
      error: () => {
        this.cargando = false;
        const msg = 'Error al conectar con el servidor. Verifique que el backend esté en ejecución.';
        this.error = msg;
        this.limpiarMarcadores();
        this.mostrarToast('error', msg);
        this.cdr.markForCheck();
      }
    });
  }

  habilitarVentana(): void {
    this.cargando = true;
    this.error = '';
    this.mensajeSinBolsines = '';
    this.realizacionExitosaDelCU = '';
    this.posicionBolsin = [];
    this.cdr.markForCheck();
  }

  mostrarCMUsuarioLogueado(nombre: string): void {
    this.nombreCMUsuarioLogueado = nombre;
    this.cdr.markForCheck();
  }

  mostrarNombreUsuarioLogueado(nombre: string): void {
    this.nombreUsuarioLogueado = nombre;
    this.cdr.markForCheck();
  }

  mostrarPosicionBolsin(bolsines: BolsinDTO[]): void {
    this.posicionBolsin = bolsines;
    this.cdr.markForCheck();
    setTimeout(() => {
      this.inicializarMapa();
      this.mapa?.invalidateSize();
      this.actualizarMarcadores();
    }, 50);
  }

  solicitarSeleccionBolsin(): void {
  }

  tomarSeleccionBolsin(bolsin: BolsinDTO): void {
    this.bolsinSeleccionado = bolsin;
    this.mostrarDetalle = true;
    this.confirmacionEmail = false;
    this.realizacionExitosaDelCU = '';
    this.actualizarResaltadoMarcadores();
    this.cdr.markForCheck();

    this.seguimientoService.seleccionarBolsin(bolsin.numeroBolsin).subscribe({
      next: () => {
        this.consultarEnvioEmail();
        this.cdr.markForCheck();
        requestAnimationFrame(() => this.volarABolsin(bolsin));
      },
      error: () => {
        const msg = 'Error al seleccionar el bolsín.';
        this.error = msg;
        this.mostrarToast('error', msg);
        this.cdr.markForCheck();
      }
    });
  }

  consultarEnvioEmail(): void {
    this.confirmacionEmail = true;
    this.cdr.markForCheck();
  }

  tomarConfirmacionEmail(confirma: boolean): void {
    if (!this.bolsinSeleccionado) return;
    this.confirmacionEmail = false;
    this.cdr.markForCheck();

    this.seguimientoService.confirmarEmail(this.bolsinSeleccionado.numeroBolsin, confirma).subscribe({
      next: (response: ConsultaSeguimientoResponse) => {
        this.mostrarRealizacionExitosaDelCU(
          response.mensaje ?? (confirma ? 'Operación completada.' : 'Consulta finalizada.')
        );
      },
      error: () => {
        const msg = 'Error al confirmar el email.';
        this.error = msg;
        this.mostrarToast('error', msg);
        this.cdr.markForCheck();
      }
    });
  }

  mostrarRealizacionExitosaDelCU(mensaje: string): void {
    this.realizacionExitosaDelCU = mensaje;
    this.mostrarToast('exito', mensaje);
    this.cdr.markForCheck();
  }

  // =========================================================================
  // Derivaciones para filtros (solo afectan la lista, no los marcadores)
  // =========================================================================

  get bolsinesFiltrados(): BolsinDTO[] {
    const precinto = this.filtros.precinto.trim();
    const cmDestino = this.filtros.cmDestino.trim().toLowerCase();
    const fecha = this.filtros.fechaActualizacion.trim();
    const senal = this.filtros.senalGps;

    return this.posicionBolsin.filter(b => {
      const coincidePrecinto =
        precinto === '' || b.numeroPrecinto.toString().includes(precinto);
      const coincideCM =
        cmDestino === '' || b.cmDestinoNombre.toLowerCase().includes(cmDestino);
      const tieneGps = b.latitud !== null && b.longitud !== null;
      const coincideGps =
        senal === 'todos' ||
        (senal === 'con-gps' && tieneGps) ||
        (senal === 'sin-gps' && !tieneGps);
      const fechaBolsin = this.extraerFecha(b.fechaHoraActualizacion);
      const coincideFecha = fecha === '' || fechaBolsin === fecha;

      return coincidePrecinto && coincideCM && coincideGps && coincideFecha;
    });
  }

  get cmDestinosDisponibles(): string[] {
    const unicos = new Set<string>();
    for (const b of this.posicionBolsin) {
      if (b.cmDestinoNombre) {
        unicos.add(b.cmDestinoNombre);
      }
    }
    return Array.from(unicos).sort((a, b) => a.localeCompare(b, 'es'));
  }

  get fechasDisponibles(): string[] {
    const unicas = new Set<string>();
    for (const b of this.posicionBolsin) {
      const fecha = this.extraerFecha(b.fechaHoraActualizacion);
      if (fecha) {
        unicas.add(fecha);
      }
    }
    return Array.from(unicas);
  }

  onFiltrosCambio(nuevosFiltros: FiltrosSeguimiento): void {
    this.filtros = { ...nuevosFiltros };
    this.cdr.markForCheck();
  }

  limpiarFiltros(): void {
    this.filtros = { ...FILTROS_INICIALES };
    this.cdr.markForCheck();
  }

  // =========================================================================
  // Sesión demo, tema, toasts y controles de UI
  // =========================================================================

  onSeleccionarUsuario(username: string): void {
    if (this.cambiandoUsuario) return;
    this.cambiandoUsuario = true;
    this.cdr.markForCheck();

    this.seguimientoService.cambiarUsuarioDemo(username).subscribe({
      next: (usuario: UsuarioDemoDTO) => {
        this.usuarioActual = usuario;
        this.cambiandoUsuario = false;
        this.limpiarEstadoLocal();
        this.limpiarMarcadores();
        this.limpiarTodosLosToasts();

        const nombreCompleto = `${usuario.nombre} ${usuario.apellido}`.trim() || usuario.username;
        this.mostrarToast(
          'info',
          `Ahora estás como ${nombreCompleto} (${usuario.rolNombre}, ${usuario.cmNombre})`
        );

        this.opcionConsultarSeguimiento();
        this.cdr.markForCheck();
      },
      error: (err: Error) => {
        this.cambiandoUsuario = false;
        const msg = err.message || 'No se pudo cambiar de usuario.';
        this.error = msg;
        this.mostrarToast('error', msg);
        this.cdr.markForCheck();
      }
    });
  }

  onSolicitarCambioUsuario(): void {
    this.headerGlass?.abrirSelectorUsuario();
  }

  onToggleColapsarPanel(): void {
    this.panelColapsado = !this.panelColapsado;
    this.cdr.markForCheck();
  }

  onSheetEstadoMovilCambio(estado: EstadoSheetMovil): void {
    this.sheetEstadoMovil = estado;
    this.cdr.markForCheck();
  }

  onCerrarDetalle(): void {
    this.mostrarDetalle = false;
    this.confirmacionEmail = false;
    this.bolsinSeleccionado = null;
    this.actualizarResaltadoMarcadores();
    this.cdr.markForCheck();
  }

  onNotificarDesdeDetalle(bolsin: BolsinDTO): void {
    this.bolsinSeleccionado = bolsin;
    this.consultarEnvioEmail();
  }

  onCentrarEnMapa(bolsin: BolsinDTO): void {
    this.volarABolsin(bolsin, true);
  }

  onAlternarTema(): void {
    this.temaOscuro = !this.temaOscuro;
    this.aplicarTemaEnDocumento(this.temaOscuro);
    this.guardarTema(this.temaOscuro ? 'dark' : 'light');
    this.cdr.markForCheck();
  }

  mostrarToast(tipo: ToastNotificacion['tipo'], mensaje: string): void {
    const id = this.siguienteToastId++;
    const nuevo: ToastNotificacion = { id, tipo, mensaje };

    const lista = [...this.toasts, nuevo];
    while (lista.length > MAX_TOASTS) {
      const descartado = lista.shift();
      if (descartado) {
        this.cancelarTimerToast(descartado.id);
      }
    }

    this.toasts = lista;
    this.programarTimerToast(id, DURACION_TOAST_MS[tipo]);
    this.cdr.markForCheck();
  }

  cerrarToast(id: number): void {
    this.cancelarTimerToast(id);
    this.toasts = this.toasts.filter(t => t.id !== id);
    this.cdr.markForCheck();
  }

  pausarToast(id: number): void {
    const estado = this.toastTimers.get(id);
    if (!estado || estado.pausado) return;

    if (estado.timerId !== null) {
      clearTimeout(estado.timerId);
      estado.timerId = null;
    }
    const transcurrido = Date.now() - estado.iniciadoEn;
    estado.restanteMs = Math.max(400, estado.restanteMs - transcurrido);
    estado.pausado = true;
  }

  reanudarToast(id: number, event?: Event): void {
    const estado = this.toastTimers.get(id);
    if (!estado || !estado.pausado) return;

    const contenedor = event?.currentTarget as HTMLElement | null;
    if (contenedor && (contenedor.matches(':hover') || contenedor.matches(':focus-within'))) {
      return;
    }

    estado.pausado = false;
    estado.iniciadoEn = Date.now();
    estado.timerId = setTimeout(() => this.cerrarToast(id), estado.restanteMs);
  }

  private programarTimerToast(id: number, duracionMs: number): void {
    const timerId = setTimeout(() => this.cerrarToast(id), duracionMs);
    this.toastTimers.set(id, {
      timerId,
      restanteMs: duracionMs,
      iniciadoEn: Date.now(),
      pausado: false
    });
  }

  private cancelarTimerToast(id: number): void {
    const estado = this.toastTimers.get(id);
    if (estado?.timerId !== null && estado?.timerId !== undefined) {
      clearTimeout(estado.timerId);
    }
    this.toastTimers.delete(id);
  }

  private limpiarTodosLosToasts(): void {
    this.toastTimers.forEach(estado => {
      if (estado.timerId !== null) {
        clearTimeout(estado.timerId);
      }
    });
    this.toastTimers.clear();
    this.toasts = [];
  }

  private inicializarTema(): void {
    const guardado = this.leerTemaGuardado();
    if (guardado === 'dark' || guardado === 'light') {
      this.temaOscuro = guardado === 'dark';
    } else {
      this.temaOscuro =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    this.aplicarTemaEnDocumento(this.temaOscuro);
  }

  private aplicarTemaEnDocumento(oscuro: boolean): void {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', oscuro ? 'dark' : 'light');
    }
  }

  private leerTemaGuardado(): string | null {
    try {
      return window.localStorage.getItem(STORAGE_KEY_TEMA);
    } catch {
      return null;
    }
  }

  private guardarTema(tema: 'light' | 'dark'): void {
    try {
      window.localStorage.setItem(STORAGE_KEY_TEMA, tema);
    } catch {
      // Ignorar si el navegador bloquea el acceso a localStorage
    }
  }

  private cargarContextoDemo(): void {
    this.seguimientoService.obtenerSesionActual().subscribe({
      next: (sesion: UsuarioDemoDTO | null) => {
        if (sesion) {
          this.usuarioActual = sesion;
          this.cdr.markForCheck();
        }
      },
      error: () => {
        // Si falla la carga de sesión demo, no bloquea el flujo principal
      }
    });

    this.seguimientoService.obtenerUsuariosDemo().subscribe({
      next: (usuarios: UsuarioDemoDTO[]) => {
        this.usuariosDemo = usuarios;
        this.cdr.markForCheck();
      },
      error: () => {
        // Si falla la carga de usuarios demo, no bloquea el flujo principal
      }
    });
  }

  private limpiarEstadoLocal(): void {
    this.bolsinSeleccionado = null;
    this.mostrarDetalle = false;
    this.confirmacionEmail = false;
    this.filtros = { ...FILTROS_INICIALES };
    this.error = '';
    this.mensajeSinBolsines = '';
    this.realizacionExitosaDelCU = '';
  }

  private extraerFecha(fechaHora: string | null): string {
    if (!fechaHora) return '';
    return fechaHora.trim().split(/\s+/)[0] ?? '';
  }

  private prefiereMovimientoReducido(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  // =========================================================================
  // Mapa Leaflet Liquid Glass (OSM + filtro oscuro en tile-pane + .lg-pin + panTo/flyTo)
  // =========================================================================

  private inicializarMapa(): void {
    if (this.mapa) return;
    const contenedor = document.getElementById('mapa');
    if (!contenedor) return;

    this.mapa = L.map('mapa', { zoomControl: false }).setView([-34.6037, -58.3816], 5);
    L.control.zoom({ position: 'bottomright' }).addTo(this.mapa);

    L.tileLayer(TILE_OSM_URL, {
      attribution: TILE_OSM_ATTRIBUTION,
      maxZoom: 19
    }).addTo(this.mapa);

    this.resizeObserver = new ResizeObserver(() => {
      this.zone.runOutsideAngular(() => this.mapa?.invalidateSize());
    });
    this.resizeObserver.observe(contenedor);
  }

  private limpiarMarcadores(): void {
    this.markersPorBolsin.forEach(marker => marker.remove());
    this.markersPorBolsin.clear();
  }

  private actualizarMarcadores(): void {
    if (!this.mapa) return;

    this.limpiarMarcadores();

    const bounds: [number, number][] = [];
    const seleccionadoId = this.bolsinSeleccionado?.numeroBolsin ?? null;

    this.posicionBolsin.forEach(bolsin => {
      if (bolsin.latitud !== null && bolsin.longitud !== null) {
        const esSeleccionado = seleccionadoId === bolsin.numeroBolsin;
        const iconoBolsin = L.divIcon({
          className: 'lg-marker-bolsin',
          html: `
            <div class="lg-pin${esSeleccionado ? ' seleccionado' : ''}" data-pin-bolsin="${bolsin.numeroBolsin}">
              <span class="lg-pin-dot"></span>
              <span class="lg-pin-num">#${bolsin.numeroBolsin}</span>
            </div>
          `,
          iconSize: [78, 34],
          iconAnchor: [39, 41],
          popupAnchor: [0, -44]
        });

        const marker = L.marker([bolsin.latitud, bolsin.longitud], {
          icon: iconoBolsin,
          zIndexOffset: esSeleccionado ? 900 : 0
        })
          .addTo(this.mapa!)
          .bindTooltip(this.armarTooltipBolsin(bolsin), {
            direction: 'top',
            offset: [0, -44],
            className: 'lg-tooltip',
            opacity: 1
          });

        marker.on('click', () =>
          this.zone.run(() => {
            this.tomarSeleccionBolsin(bolsin);
            this.sidebarPanel?.desplazarABolsin(bolsin.numeroBolsin);
          })
        );

        this.markersPorBolsin.set(bolsin.numeroBolsin, marker);
        bounds.push([bolsin.latitud, bolsin.longitud]);
      }
    });

    if (bounds.length > 0) {
      this.encuadrarMarcadores(bounds);
    }
  }

  private actualizarResaltadoMarcadores(): void {
    const seleccionadoId = this.bolsinSeleccionado?.numeroBolsin ?? null;

    this.markersPorBolsin.forEach((marker, numeroBolsin) => {
      const activo = seleccionadoId === numeroBolsin;
      const pinEl = marker.getElement()?.querySelector('.lg-pin');
      pinEl?.classList.toggle('seleccionado', activo);
      marker.setZIndexOffset(activo ? 900 : 0);
    });
  }

  private encuadrarMarcadores(bounds: [number, number][]): void {
    if (!this.mapa) return;

    const size = this.mapa.getSize();
    let paddingTopLeft: L.PointExpression;
    let paddingBottomRight: L.PointExpression;

    if (this.esLayoutMovilVertical()) {
      const margenes = this.obtenerMargenesMovil(size.y);
      const topPad = Math.min(margenes.top + 48, Math.floor(size.y * 0.55));
      const bottomPad = Math.min(margenes.bottom + 24, Math.floor(size.y * 0.55));
      paddingTopLeft = [36, topPad];
      paddingBottomRight = [36, bottomPad];
    } else if (this.esLayoutMovilHorizontal()) {
      const leftPad = this.panelColapsado ? 50 : Math.min(315, Math.floor(size.x * 0.48));
      const rightPad = this.mostrarDetalle ? Math.min(325, Math.floor(size.x * 0.45)) : 65;
      paddingTopLeft = [leftPad, 88];
      paddingBottomRight = [rightPad, 44];
    } else {
      const rightPad = 90;
      const maxLeftPad = Math.max(80, size.x - rightPad - 160);
      const leftPad = this.panelColapsado ? 80 : Math.min(450, maxLeftPad);
      const topPad = 130;
      const bottomPad = 85;

      paddingTopLeft = [leftPad, topPad];
      paddingBottomRight = [rightPad, bottomPad];
    }

    this.mapa.fitBounds(bounds, {
      paddingTopLeft,
      paddingBottomRight,
      maxZoom: 11,
      animate: !this.prefiereMovimientoReducido()
    });
  }

  private volarABolsin(bolsin: BolsinDTO, forzarAcercamiento = false): void {
    if (!this.mapa || bolsin.latitud === null || bolsin.longitud === null) return;

    const coords = L.latLng(bolsin.latitud, bolsin.longitud);
    const currentZoom = this.mapa.getZoom();
    const targetZoom = currentZoom >= 8 ? currentZoom : 8;
    const reducedMotion = this.prefiereMovimientoReducido();

    const yaEnPantalla = this.mapa.getBounds().contains(coords);

    if (yaEnPantalla && !forzarAcercamiento) {
      const destino = this.compensarPorPaneles(coords, currentZoom);
      this.mapa.panTo(destino, {
        animate: !reducedMotion,
        duration: 0.85,
        easeLinearity: 0.25
      });
      return;
    }

    const destino = this.compensarPorPaneles(coords, targetZoom);

    if (reducedMotion) {
      this.mapa.setView(destino, targetZoom, { animate: false });
    } else if (targetZoom === currentZoom) {
      this.mapa.panTo(destino, {
        animate: true,
        duration: 0.85,
        easeLinearity: 0.25
      });
    } else {
      this.mapa.flyTo(destino, targetZoom, {
        duration: 0.9,
        easeLinearity: 0.25
      });
    }
  }

  private compensarPorPaneles(coords: L.LatLng, zoom: number): L.LatLng {
    if (!this.mapa) return coords;
    const size = this.mapa.getSize();

    if (this.esLayoutMovilVertical()) {
      const margenes = this.obtenerMargenesMovil(size.y);
      // Compensar verticalmente para centrar el pin en la franja libre entre detalle y bottom sheet
      const offsetY = (margenes.top + 20 - margenes.bottom) / 2;
      if (Math.abs(offsetY) <= 4) return coords;

      const projected = this.mapa.project(coords, zoom);
      return this.mapa.unproject(L.point(projected.x, projected.y - offsetY), zoom);
    }

    const leftOcclusion = this.panelColapsado
      ? 0
      : this.esLayoutMovilHorizontal()
        ? 300
        : 388;
    const rightOcclusion = this.mostrarDetalle
      ? this.esLayoutMovilHorizontal()
        ? 312
        : 380
      : 0;
    const offsetX = (leftOcclusion - rightOcclusion) / 2;
    if (Math.abs(offsetX) <= 4) return coords;

    const projected = this.mapa.project(coords, zoom);
    return this.mapa.unproject(L.point(projected.x - offsetX, projected.y), zoom);
  }

  private esLayoutMovilVertical(): boolean {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= 768 && window.innerHeight > 500;
  }

  private esLayoutMovilHorizontal(): boolean {
    if (typeof window === 'undefined') return false;
    return window.innerHeight <= 500 && window.innerWidth <= 960;
  }

  private obtenerMargenesMovil(viewportHeight: number): { top: number; bottom: number } {
    const headerEl = document.querySelector<HTMLElement>('.capa-header');
    const detalleEl = document.querySelector<HTMLElement>('.capa-detalle');

    const headerBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 68;
    let top = headerBottom;

    if (this.mostrarDetalle) {
      const detalleBottom = detalleEl
        ? detalleEl.getBoundingClientRect().bottom
        : headerBottom + Math.min(viewportHeight * 0.4, 310);
      top = Math.max(headerBottom, detalleBottom);
    }

    // Altura objetivo del bottom sheet + margen para leyenda y controles de zoom
    let sheetAltura: number;
    if (this.sheetEstadoMovil === 'minima') {
      sheetAltura = 84;
    } else if (this.sheetEstadoMovil === 'expandida') {
      sheetAltura = Math.round(viewportHeight * 0.76);
    } else {
      sheetAltura = Math.round(viewportHeight * 0.42);
    }

    return {
      top,
      bottom: sheetAltura + 46
    };
  }

  private armarTooltipBolsin(bolsin: BolsinDTO): string {
    const destino = this.escaparHtml(bolsin.cmDestinoNombre);
    return `<strong>#${bolsin.numeroBolsin}</strong> · ${destino}`;
  }

  private escaparHtml(texto: string): string {
    return texto
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
