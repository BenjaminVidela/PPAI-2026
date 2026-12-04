import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  input,
  output,
  viewChild
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { BolsinDTO } from '../../../../models/bolsin.model';

@Component({
  selector: 'app-bolsin-detail',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './bolsin-detail.component.html',
  styleUrl: './bolsin-detail.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BolsinDetailComponent {
  private readonly btnConfirmar = viewChild<ElementRef<HTMLButtonElement>>('btnConfirmar');

  readonly bolsin = input<BolsinDTO | null>(null);
  readonly confirmacionAbierta = input<boolean>(false);

  readonly cerrar = output<void>();
  readonly notificarGcm = output<BolsinDTO>();
  readonly confirmarEmail = output<boolean>();
  readonly centrarEnMapa = output<BolsinDTO>();

  readonly tieneGps = computed(() => {
    const b = this.bolsin();
    return b !== null && b.latitud !== null && b.longitud !== null;
  });

  constructor() {
    effect(() => {
      const abierta = this.confirmacionAbierta();
      const b = this.bolsin();
      if (abierta && b) {
        setTimeout(() => {
          this.btnConfirmar()?.nativeElement.focus();
        }, 40);
      }
    });
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscape(event: Event): void {
    if (!this.confirmacionAbierta() || !this.bolsin()) return;
    event.preventDefault();
    this.confirmarEmail.emit(false);
  }
}
