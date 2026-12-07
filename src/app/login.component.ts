import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DatosService } from './datos.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="contenedor pagina estrecho">
      <h1>Ingresar</h1>

      <form class="tarjeta formulario" (ngSubmit)="entrar()">
        <div class="campo">
          <label>Correo electrónico</label>
          <input type="email" name="correo" [(ngModel)]="correo" required />
        </div>

        <div class="campo">
          <label>Contraseña</label>
          <input type="password" name="clave" [(ngModel)]="clave" required />
        </div>

        <p class="error-campo" *ngIf="error">{{ error }}</p>

        <button type="submit" class="btn btn-primario">Iniciar sesión</button>

        <div class="separador">o</div>

        <button type="button" class="btn btn-google" (click)="entrarGoogle()">
          Continuar con Google
        </button>

        <p class="pequeno">¿No tienes cuenta? <a routerLink="/registro">Crear cuenta</a></p>
      </form>
    </section>
  `,
})
export class LoginComponent {
  correo = '';
  clave = '';
  error = '';

  constructor(private datos: DatosService, private router: Router) {}

  async entrar(): Promise<void> {
    if (!this.correo.trim() || !this.clave.trim()) {
      this.error = 'Completa tu correo y contraseña.';
      return;
    }
    this.error = '';
    const err = await this.datos.loginCorreo(this.correo.trim(), this.clave);
    if (err) {
      this.error = err;
    } else {
      this.router.navigate(['/servicios']);
    }
  }

  async entrarGoogle(): Promise<void> {
    this.error = '';
    const err = await this.datos.loginConGoogle();
    if (err) {
      this.error = err;
    } else {
      this.router.navigate(['/servicios']);
    }
  }
}