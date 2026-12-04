import { TablerIconsModule } from 'angular-tabler-icons';
import { OnDestroy } from '@angular/core';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MaterialModule } from '../../../material.module';
import { MatButtonModule } from '@angular/material/button';
import { authViewAnimation } from '../auth-view.animation';

@Component({
    selector: 'app-error',
    imports: [RouterModule, MaterialModule, MatButtonModule, TablerIconsModule],
    templateUrl: './error.component.html',
    styleUrls: ['./error.component.scss'],
    animations: [authViewAnimation]
})
export class AppErrorComponent implements OnDestroy {
  readonly anio = new Date().getFullYear();
  hora = this.horaActual();
  private reloj = setInterval(() => (this.hora = this.horaActual()), 15000);

  private horaActual(): string {
    return new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  }

  ngOnDestroy(): void {
    clearInterval(this.reloj);
  }
}
