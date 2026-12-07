import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DatosService } from './datos.service';

@Component({
  selector: 'app-servicios',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="contenedor pagina">
      <h1>Servicios</h1>
      <p>Selecciona un servicio para revisar su horario disponible.</p>

      <div class="rejilla">
        <article class="tarjeta servicio" *ngFor="let s of datos.servicios">
          <h2>{{ s.nombre }}</h2>
          <p>{{ s.descripcion }}</p>
          <p class="meta">Duración: {{ s.duracionMin }} min · {{ s.tipoRecurso }}: {{ s.recurso }}</p>
          <a [routerLink]="['/servicios', s.id]" class="btn btn-primario">Reservar</a>
        </article>
      </div>
    </section>
  `,
})
export class ServiciosComponent {
  constructor(public datos: DatosService) {}
}