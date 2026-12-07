import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatosService, Servicio } from './datos.service';

@Component({
  selector: 'app-detalle-servicio',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
   @if (servicio) {
  <section class="contenedor pagina">
    <a routerLink="/servicios" class="volver">Volver a servicios</a>
    <h1>{{ servicio.nombre }}</h1>
    <p>{{ servicio.descripcion }}</p>
    <p class="meta">
      Duración: {{ servicio.duracionMin }} min · {{ servicio.tipoRecurso }}: {{ servicio.recurso }}
    </p>

    <div class="tarjeta">
      <h2>Reservar</h2>
      <label>Fecha</label>
      <input type="date" [min]="hoy" [(ngModel)]="fecha" (change)="horaElegida = ''" />

      <h3>Horarios disponibles</h3>
      @if (fecha) {
        <div class="horarios">
          @for (h of datos.horasDisponibles(servicio, fecha); track h) {
            <button
              type="button"
              class="hora"
              [class.elegida]="horaElegida === h"
              (click)="horaElegida = h"
            >
              {{ h }}
            </button>
          } @empty {
            <p class="meta">No hay horarios disponibles para esta fecha.</p>
          }
        </div>
      } @else {
        <p class="meta">Elige una fecha primero.</p>
      }

      @if (mensajeError) {
        <p class="error-campo">{{ mensajeError }}</p>
      }
      @if (mensajeOk) {
        <p class="alerta alerta-ok">{{ mensajeOk }}</p>
      }

      <button type="button" class="btn btn-primario" (click)="reservar()">Confirmar reserva</button>
    </div>
  </section>
} @else {
  <section class="contenedor pagina">
    <p>Servicio no encontrado.</p>
    <a routerLink="/servicios" class="btn btn-primario">Ver servicios</a>
  </section>
}
  `,
})

export class DetalleServicioComponent {
  servicio?: Servicio;
  hoy = new Date().toISOString().slice(0, 10);
  fecha = this.hoy;
  horaElegida = '';
  mensajeError = '';
  mensajeOk = '';

  constructor(private route: ActivatedRoute, public datos: DatosService) {
    const id = this.route.snapshot.paramMap.get('id');
    this.servicio = this.datos.servicios.find(s => s.id === id);
  }

  async reservar(): Promise<void> {
    if (!this.servicio) return;
    this.mensajeError = '';
    this.mensajeOk = '';

    const error = await this.datos.crearReserva(this.servicio, this.fecha, this.horaElegida);
    if (error) {
      this.mensajeError = error;
    } else {
      this.mensajeOk = `Reserva guardada para el ${this.fecha} a las ${this.horaElegida}.`;
      this.horaElegida = '';
    }
  }
}