import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import {
  BolsinDTO,
  EstadoSheetMovil,
  FiltrosSeguimiento,
  SenalGpsFiltro,
  UsuarioDemoDTO
} from '../../../../models/bolsin.model';
import { BolsinCardComponent } from '../bolsin-card/bolsin-card.component';

interface ChipFiltroActivo {
  clave: keyof FiltrosSeguimiento;
  etiqueta: string;
}

@Component({
  selector: 'app-sidebar-panel',
  standalone: true,
  imports: [BolsinCardComponent],
  templateUrl: './sidebar-panel.component.html',
  styleUrl: './sidebar-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SidebarPanelComponent {
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly bolsines = input<BolsinDTO[]>([]);
  readonly totalBolsines = input<number>(0);
  readonly bolsinSeleccionado = input<BolsinDTO | null>(null);
  readonly detalleAbierto = input<boolean>(false);
  readonly filtros = input.required<FiltrosSeguimiento>();
  readonly cmDestinosDisponibles = input<string[]>([]);
  readonly fechasDisponibles = input<string[]>([]);
  readonly usuarioActual = input<UsuarioDemoDTO | null>(null);
  readonly nombreCMOrigen = input<string>('');
  readonly cargando = input<boolean>(false);
  readonly colapsado = input<boolean>(false);
  readonly mensajeError = input<string>('');
  readonly errorConexion = input<string>('');

  readonly filtrosCambio = output<FiltrosSeguimiento>();
  readonly limpiarFiltros = output<void>();
  readonly seleccionarBolsin = output<BolsinDTO>();
  readonly toggleColapsar = output<void>();
  readonly solicitarCambioUsuario = output<void>();
  readonly solicitarActualizar = output<void>();
  readonly sheetEstadoCambio = output<EstadoSheetMovil>();

  readonly filtrosAbiertos = signal(false);
  readonly sheetEstado = signal<EstadoSheetMovil>('media');

  private estadoPrevioAntesDetalle: EstadoSheetMovil = 'media';
  private detalleEstabaAbierto = false;
  private touchStartY = 0;
  private touchLastY = 0;
  private ultimoArrastreEn = 0;

  constructor() {
    effect(() => {
      const abierto = this.detalleAbierto();
      if (abierto && !this.detalleEstabaAbierto) {
        this.estadoPrevioAntesDetalle = this.sheetEstado();
        this.detalleEstabaAbierto = true;
        this.actualizarEstadoSheet('minima');
      } else if (!abierto && this.detalleEstabaAbierto) {
        this.detalleEstabaAbierto = false;
        this.actualizarEstadoSheet(this.estadoPrevioAntesDetalle);
      }
    });
  }

  readonly cmVisible = computed(() => {
    return this.nombreCMOrigen() || this.usuarioActual()?.cmNombre || '';
  });

  readonly nombreUsuarioVisible = computed(() => {
    const u = this.usuarioActual();
    if (!u) return '';
    return `${u.nombre} ${u.apellido}`.trim() || u.username;
  });

  readonly chipsActivos = computed<ChipFiltroActivo[]>(() => {
    const f = this.filtros();
    const chips: ChipFiltroActivo[] = [];
    if (f.precinto.trim()) {
      chips.push({ clave: 'precinto', etiqueta: `Precinto: ${f.precinto.trim()}` });
    }
    if (f.cmDestino.trim()) {
      chips.push({ clave: 'cmDestino', etiqueta: `Destino: ${f.cmDestino.trim()}` });
    }
    if (f.fechaActualizacion.trim()) {
      chips.push({ clave: 'fechaActualizacion', etiqueta: `Fecha: ${f.fechaActualizacion.trim()}` });
    }
    if (f.senalGps !== 'todos') {
      chips.push({
        clave: 'senalGps',
        etiqueta: f.senalGps === 'con-gps' ? 'Con señal GPS' : 'Sin señal GPS'
      });
    }
    return chips;
  });

  readonly cantidadFiltrosAvanzados = computed(() => {
    const f = this.filtros();
    let count = 0;
    if (f.cmDestino.trim()) count++;
    if (f.fechaActualizacion.trim()) count++;
    if (f.senalGps !== 'todos') count++;
    return count;
  });

  readonly textoContador = computed(() => {
    const n = this.bolsines().length;
    return n === 1 ? '1 bolsín encontrado' : `${n} bolsines encontrados`;
  });

  readonly etiquetaHandleMovil = computed(() => {
    const estado = this.sheetEstado();
    if (estado === 'minima') return 'Mostrar lista de bolsines';
    if (estado === 'media') return 'Expandir lista de bolsines';
    return 'Minimizar lista de bolsines';
  });

  actualizarPrecinto(valor: string): void {
    this.filtrosCambio.emit({ ...this.filtros(), precinto: valor });
  }

  actualizarCMDestino(valor: string): void {
    this.filtrosCambio.emit({ ...this.filtros(), cmDestino: valor });
  }

  actualizarFecha(valor: string): void {
    this.filtrosCambio.emit({ ...this.filtros(), fechaActualizacion: valor });
  }

  actualizarSenalGps(valor: SenalGpsFiltro): void {
    this.filtrosCambio.emit({ ...this.filtros(), senalGps: valor });
  }

  quitarFiltro(clave: keyof FiltrosSeguimiento): void {
    const actual = this.filtros();
    if (clave === 'senalGps') {
      this.filtrosCambio.emit({ ...actual, senalGps: 'todos' });
      return;
    }
    this.filtrosCambio.emit({ ...actual, [clave]: '' });
  }

  toggleFiltros(): void {
    this.filtrosAbiertos.update(v => !v);
  }

  onFocoBuscador(): void {
    if (this.sheetEstado() === 'minima') {
      this.actualizarEstadoSheet('media');
    }
  }

  ciclarSheetMovil(): void {
    if (Date.now() - this.ultimoArrastreEn < 250) return;
    const actual = this.sheetEstado();
    if (actual === 'minima') {
      this.actualizarEstadoSheet('media');
    } else if (actual === 'media') {
      this.actualizarEstadoSheet('expandida');
    } else {
      this.actualizarEstadoSheet('minima');
    }
  }

  onTouchStart(event: TouchEvent): void {
    if (event.touches.length > 0) {
      this.touchStartY = event.touches[0].clientY;
      this.touchLastY = this.touchStartY;
    }
  }

  onTouchMove(event: TouchEvent): void {
    if (event.touches.length > 0) {
      this.touchLastY = event.touches[0].clientY;
    }
  }

  onTouchEnd(event: TouchEvent): void {
    const endY =
      event.changedTouches.length > 0
        ? event.changedTouches[0].clientY
        : this.touchLastY;
    const deltaY = endY - this.touchStartY;
    const actual = this.sheetEstado();

    if (deltaY < -28) {
      this.ultimoArrastreEn = Date.now();
      this.actualizarEstadoSheet(actual === 'minima' ? 'media' : 'expandida');
    } else if (deltaY > 28) {
      this.ultimoArrastreEn = Date.now();
      this.actualizarEstadoSheet(actual === 'expandida' ? 'media' : 'minima');
    }
  }

  desplazarABolsin(numeroBolsin: number): void {
    const el = this.hostRef.nativeElement.querySelector<HTMLElement>(
      `[data-bolsin-id="${numeroBolsin}"]`
    );
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  private actualizarEstadoSheet(nuevo: EstadoSheetMovil): void {
    if (this.sheetEstado() === nuevo) return;
    this.sheetEstado.set(nuevo);
    this.sheetEstadoCambio.emit(nuevo);
  }
}
