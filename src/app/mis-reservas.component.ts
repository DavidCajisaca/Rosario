import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DatosService, Reserva } from './datos.service';

@Component({
  selector: 'app-mis-reservas',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="contenedor pagina">
      <h1>Mis reservas</h1>

      <div *ngIf="!datos.autenticado; else lista" class="tarjeta">
        <p>Debes iniciar sesión para ver tus reservas.</p>
        <a routerLink="/login" class="btn btn-primario">Ir a ingresar</a>
      </div>

      <ng-template #lista>
        <p class="error-campo" *ngIf="error">{{ error }}</p>

        <div *ngIf="misReservas.length === 0" class="vacio">
          <h2>Aún no tienes reservas</h2>
          <a routerLink="/servicios" class="btn btn-primario">Hacer una reserva</a>
        </div>

        <div class="lista-reservas">
          <article class="tarjeta reserva" *ngFor="let r of misReservas">
            <div>
              <h3>{{ r.servicioNombre }}</h3>
              <p class="meta">{{ r.fecha }} a las {{ r.hora }} · {{ r.recurso }}</p>
              <span class="estado estado-{{ r.estado }}">{{ r.estado }}</span>
            </div>

            <div class="reserva-acciones" *ngIf="r.estado === 'CONFIRMADA'">
              <button type="button" class="btn btn-peligro btn-peq" (click)="cancelar(r)">
                Cancelar
              </button>
            </div>
          </article>
        </div>
      </ng-template>
    </section>
  `,
})
export class MisReservasComponent {
  error = '';

  constructor(public datos: DatosService) {}

  get misReservas(): Reserva[] {
    const uid = this.datos.usuarioActual?.uid;
    return this.datos.reservas.filter(r => r.clienteId === uid);
  }

  async cancelar(reserva: Reserva): Promise<void> {
    this.error = '';
    const err = await this.datos.cambiarEstado(reserva.id, 'CANCELADA');
    if (err) {
      this.error = err;
    }
  }
}