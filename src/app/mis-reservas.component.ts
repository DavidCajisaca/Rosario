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

  @if (!datos.autenticado) {
    <div class="tarjeta">
      <p>Debes iniciar sesión para ver tus reservas.</p>
      <a routerLink="/login" class="btn btn-primario">Ir a ingresar</a>
    </div>
  } @else {
    @if (error) {
      <p class="error-campo">{{ error }}</p>
    }

    @if (misReservas.length === 0) {
      <div class="vacio">
        <h2>Aún no tienes reservas</h2>
        <a routerLink="/servicios" class="btn btn-primario">Hacer una reserva</a>
      </div>
    } @else {
      <div class="lista-reservas">
        @for (r of misReservas; track r.id) {
          <article class="tarjeta reserva">
            <div>
              <h3>{{ r.servicioNombre }}</h3>
              <p class="meta">{{ r.fecha }} a las {{ r.hora }} · {{ r.recurso }}</p>
              <span class="estado estado-{{ r.estado }}">{{ r.estado }}</span>
            </div>

            @if (r.estado === 'CONFIRMADA') {
              <div class="reserva-acciones">
                <button type="button" class="btn btn-peligro btn-peq" (click)="cancelar(r)">
                  Cancelar
                </button>
              </div>
            }
          </article>
        }
      </div>
    }
  }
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