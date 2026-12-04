import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { BolsinDTO } from '../../../../models/bolsin.model';

@Component({
  selector: 'app-bolsin-card',
  standalone: true,
  imports: [],
  templateUrl: './bolsin-card.component.html',
  styleUrl: './bolsin-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BolsinCardComponent {
  readonly bolsin = input.required<BolsinDTO>();
  readonly seleccionado = input<boolean>(false);

  readonly seleccionar = output<BolsinDTO>();

  readonly tieneGps = computed(() => {
    const b = this.bolsin();
    return b.latitud !== null && b.longitud !== null;
  });

  readonly horaActualizacion = computed(() => {
    const raw = this.bolsin().fechaHoraActualizacion;
    if (!raw) return 'Sin horario';
    const partes = raw.trim().split(/\s+/);
    if (partes.length >= 2) {
      return `${partes[1].slice(0, 5)} · ${partes[0]}`;
    }
    return raw;
  });

  onSeleccionar(): void {
    this.seleccionar.emit(this.bolsin());
  }
}
