import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { UsuarioDemoDTO } from '../../../../models/bolsin.model';

const AVATAR_PALETTE: readonly string[] = [
  '#1d4ed8', // Azul profundo
  '#0f766e', // Verde azulado
  '#6d28d9', // Violeta
  '#be123c', // Carmesí
  '#b45309', // Ámbar oscuro
  '#0369a1', // Cian oscuro
  '#4338ca', // Índigo
  '#15803d'  // Esmeralda oscuro
];

@Component({
  selector: 'app-user-switcher',
  standalone: true,
  imports: [],
  templateUrl: './user-switcher.component.html',
  styleUrl: './user-switcher.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserSwitcherComponent {
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly usuarioActual = input<UsuarioDemoDTO | null>(null);
  readonly usuarios = input<UsuarioDemoDTO[]>([]);
  readonly cargando = input<boolean>(false);

  readonly seleccionarUsuario = output<string>();

  readonly abierto = signal(false);
  readonly indiceActivo = signal(0);

  readonly nombreCompletoActual = computed(() => {
    const u = this.usuarioActual();
    return u ? this.obtenerNombreCompleto(u) : '';
  });

  readonly inicialesActual = computed(() => {
    const u = this.usuarioActual();
    return u ? this.obtenerIniciales(u) : '?';
  });

  readonly colorActual = computed(() => {
    const u = this.usuarioActual();
    return u ? this.obtenerColorAvatar(u.username) : AVATAR_PALETTE[0];
  });

  toggleMenu(): void {
    if (this.cargando()) return;
    if (this.abierto()) {
      this.cerrarMenu();
    } else {
      this.abrirMenu();
    }
  }

  abrirMenu(): void {
    const lista = this.usuarios();
    const actual = this.usuarioActual();
    const idx = actual ? lista.findIndex(u => u.username === actual.username) : 0;
    this.indiceActivo.set(idx >= 0 ? idx : 0);
    this.abierto.set(true);
  }

  abrirDesdeExterior(): void {
    setTimeout(() => {
      this.abrirMenu();
      const trigger = this.hostRef.nativeElement.querySelector<HTMLButtonElement>('.us-trigger');
      trigger?.focus();
    }, 0);
  }

  cerrarMenu(enfocarTrigger = false): void {
    this.abierto.set(false);
    if (enfocarTrigger) {
      const trigger = this.hostRef.nativeElement.querySelector<HTMLButtonElement>('.us-trigger');
      trigger?.focus();
    }
  }

  elegir(usuario: UsuarioDemoDTO): void {
    this.cerrarMenu(true);
    if (usuario.username === this.usuarioActual()?.username) {
      return;
    }
    this.seleccionarUsuario.emit(usuario.username);
  }

  manejarTecladoTrigger(event: KeyboardEvent): void {
    if (this.cargando()) return;

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.abierto()) {
        this.abrirMenu();
      } else {
        this.moverFoco(event.key === 'ArrowDown' ? 1 : -1);
      }
      return;
    }

    if (event.key === 'Escape' && this.abierto()) {
      event.preventDefault();
      this.cerrarMenu(true);
      return;
    }

    if (this.abierto()) {
      this.manejarTeclasMenu(event);
    }
  }

  manejarTeclasMenu(event: KeyboardEvent): void {
    const lista = this.usuarios();
    if (lista.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.moverFoco(1);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.moverFoco(-1);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      this.indiceActivo.set(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      this.indiceActivo.set(lista.length - 1);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const seleccionado = lista[this.indiceActivo()];
      if (seleccionado) {
        this.elegir(seleccionado);
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      this.cerrarMenu(true);
      return;
    }

    // Atajos numéricos 1 a 4 para elegir rápidamente los primeros 4 usuarios
    if (event.key >= '1' && event.key <= '4') {
      const idx = Number(event.key) - 1;
      const objetivo = lista[idx];
      if (objetivo) {
        event.preventDefault();
        this.elegir(objetivo);
      }
    }
  }

  obtenerNombreCompleto(usuario: UsuarioDemoDTO): string {
    const completo = `${usuario.nombre} ${usuario.apellido}`.trim();
    return completo || usuario.username;
  }

  obtenerIniciales(usuario: UsuarioDemoDTO): string {
    const n = usuario.nombre.trim().charAt(0);
    const a = usuario.apellido.trim().charAt(0);
    const combinado = `${n}${a}`.toUpperCase();
    return combinado || usuario.username.slice(0, 2).toUpperCase();
  }

  obtenerColorAvatar(username: string): string {
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = (hash * 31 + username.charCodeAt(i)) | 0;
    }
    const index = Math.abs(hash) % AVATAR_PALETTE.length;
    return AVATAR_PALETTE[index];
  }

  @HostListener('document:click', ['$event'])
  onClickExterior(event: MouseEvent): void {
    if (!this.abierto()) return;
    const target = event.target as Node | null;
    if (target && !this.hostRef.nativeElement.contains(target)) {
      this.cerrarMenu(false);
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeydownGlobal(event: KeyboardEvent): void {
    if (!this.abierto()) return;
    const target = event.target as Node | null;
    if (target && this.hostRef.nativeElement.contains(target)) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.cerrarMenu(true);
    }
  }

  private moverFoco(delta: number): void {
    const total = this.usuarios().length;
    if (total === 0) return;
    const siguiente = (this.indiceActivo() + delta + total) % total;
    this.indiceActivo.set(siguiente);
  }
}
