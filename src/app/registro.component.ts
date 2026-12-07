import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DatosService } from './datos.service';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="contenedor pagina estrecho">
      <h1>Crear cuenta</h1>

      <form class="tarjeta formulario" (ngSubmit)="registrar()">
        <div class="campo">
          <label>Nombre</label>
          <input type="text" name="nombre" [(ngModel)]="nombre" required />
        </div>

        <div class="campo">
          <label>Correo electrónico</label>
          <input type="email" name="correo" [(ngModel)]="correo" required />
        </div>

        <div class="campo">
          <label>Contraseña</label>
          <input type="password" name="clave" [(ngModel)]="clave" required />
        </div>

        <p class="error-campo" *ngIf="error">{{ error }}</p>

        <button type="submit" class="btn btn-primario">Registrarme</button>

        <div class="separador">o</div>

        <button type="button" class="btn btn-google" (click)="registrarGoogle()">
          Continuar con Google
        </button>

        <p class="pequeno">¿Ya tienes cuenta? <a routerLink="/login">Ingresar</a></p>
      </form>
    </section>
  `,
})
export class RegistroComponent {
  nombre = '';
  correo = '';
  clave = '';
  error = '';

  constructor(private datos: DatosService, private router: Router) {}

  async registrar(): Promise<void> {
    if (!this.nombre.trim() || !this.correo.trim() || !this.clave.trim()) {
      this.error = 'Llena todos los campos.';
      return;
    }
    this.error = '';
    const err = await this.datos.registroCorreo(this.nombre.trim(), this.correo.trim(), this.clave);
    if (err) {
      this.error = err;
    } else {
      this.router.navigate(['/servicios']);
    }
  }

  async registrarGoogle(): Promise<void> {
    this.error = '';
    const err = await this.datos.loginConGoogle();
    if (err) {
      this.error = err;
    } else {
      this.router.navigate(['/servicios']);
    }
  }
}