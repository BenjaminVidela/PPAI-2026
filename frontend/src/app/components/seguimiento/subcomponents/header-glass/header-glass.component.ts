import { ChangeDetectionStrategy, Component, input, output, viewChild } from '@angular/core';
import { UsuarioDemoDTO } from '../../../../models/bolsin.model';
import { UserSwitcherComponent } from '../user-switcher/user-switcher.component';

@Component({
  selector: 'app-header-glass',
  standalone: true,
  imports: [UserSwitcherComponent],
  templateUrl: './header-glass.component.html',
  styleUrl: './header-glass.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderGlassComponent {
  private readonly userSwitcher = viewChild(UserSwitcherComponent);

  readonly usuarioActual = input<UsuarioDemoDTO | null>(null);
  readonly usuarios = input<UsuarioDemoDTO[]>([]);
  readonly cargando = input<boolean>(false);
  readonly cambiandoUsuario = input<boolean>(false);
  readonly temaOscuro = input<boolean>(false);

  readonly seleccionarUsuario = output<string>();
  readonly alternarTema = output<void>();
  readonly actualizar = output<void>();

  abrirSelectorUsuario(): void {
    this.userSwitcher()?.abrirDesdeExterior();
  }
}
