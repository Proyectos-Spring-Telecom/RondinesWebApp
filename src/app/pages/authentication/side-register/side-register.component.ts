import { TablerIconsModule } from 'angular-tabler-icons';
import { OnDestroy } from '@angular/core';
import { Component } from '@angular/core';
import { CoreService } from 'src/app/services/core.service';
import { FormGroup, FormControl, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MaterialModule } from '../../../material.module';
import { authViewAnimation } from '../auth-view.animation';

@Component({
    selector: 'app-side-register',
    imports: [RouterModule, MaterialModule, FormsModule, ReactiveFormsModule, TablerIconsModule],
    templateUrl: './side-register.component.html',
    styleUrls: ['./side-register.component.scss'],
    animations: [authViewAnimation]
})
export class AppSideRegisterComponent implements OnDestroy {
  readonly anio = new Date().getFullYear();
  hora = this.horaActual();
  private reloj = setInterval(() => (this.hora = this.horaActual()), 15000);

  private horaActual(): string {
    return new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  }

  ngOnDestroy(): void {
    clearInterval(this.reloj);
  }

  options = this.settings.getOptions();

  constructor(private settings: CoreService, private router: Router) { }

  form = new FormGroup({
    uname: new FormControl('', [Validators.required, Validators.minLength(6)]),
    email: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required]),
  });

  get f() {
    return this.form.controls;
  }

  submit() {
    // console.log(this.form.value);
    this.router.navigate(['/dashboards/dashboard1']);
  }
}
