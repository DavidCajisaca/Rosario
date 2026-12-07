import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DatosService } from './datos.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <a class="saltar" href="#contenido">Saltar al contenido</a>

    <header class="cabecera">
      <div class="contenedor cabecera-fila">
        <a routerLink="/" class="marca" (click)="menuAbierto = false">
          <span>{{ datos.parroquia.nombre }}</span>
        </a>

        <button class="boton-menu" type="button" (click)="menuAbierto = !menuAbierto">
          Menú
        </button>

        <nav class="nav" [class.abierto]="menuAbierto">
          <a routerLink="/" routerLinkActive="activo" [routerLinkActiveOptions]="{ exact: true }" (click)="menuAbierto = false">Inicio</a>
          <a routerLink="/servicios" routerLinkActive="activo" (click)="menuAbierto = false">Servicios</a>

          @if (datos.autenticado) {
            <a routerLink="/mis-reservas" routerLinkActive="activo" (click)="menuAbierto = false">Mis reservas</a>
          }

          @if (datos.esAdmin) {
            <a routerLink="/admin" routerLinkActive="activo" (click)="menuAbierto = false">Administración</a>
          }

          @if (datos.autenticado) {
            <span class="nav-usuario">{{ datos.usuarioActual?.nombre }}</span>
            <button type="button" class="btn btn-linea btn-peq" (click)="salir()">Cerrar sesión</button>
          } @else {
            <a routerLink="/login" (click)="menuAbierto = false">Ingresar</a>
            <a routerLink="/registro" class="btn btn-primario btn-peq" (click)="menuAbierto = false">Crear cuenta</a>
          }
        </nav>
      </div>
    </header>

    <main id="contenido">
      <router-outlet></router-outlet>
    </main>

    <footer class="pie">
      <div class="contenedor">
        <p><strong>{{ datos.parroquia.nombre }}</strong></p>
        <p>{{ datos.parroquia.direccion }} - Tel: {{ datos.parroquia.telefono }}</p>
        <p class="pequeno">Zona horaria: {{ datos.parroquia.zonaHoraria }}</p>
      </div>
    </footer>
  `,
})
export class AppComponent {
  menuAbierto = false;

  constructor(public datos: DatosService) {}

  salir(): void {
    this.datos.logout();
    this.menuAbierto = false;
  }
}