import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatosService } from './datos.service';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section>
      <div class="banner">
        <img
          src="/iglesia.jpg"
          alt="Iglesia Santísimo Rosario"
          class="banner-img"
        />
      </div>
    </section>

    <section class="hero">
      <div class="contenedor">
        <h1>{{ datos.parroquia.nombre }}</h1>
        <p class="hero-texto">Consulta servicios parroquiales y reserva un horario de forma rápida.</p>
        <div class="acciones">
          <a routerLink="/servicios" class="btn btn-primario">Ver servicios</a>
          <a routerLink="/mis-reservas" class="btn btn-claro">Mis reservas</a>
        </div>
      </div>
    </section>

    <section class="contenedor pagina">
      <h2>¿Cómo reservar?</h2>
      <ul class="pasos">
        <li><strong>1. Elige un servicio</strong><span>Revisa duración y espacio disponible.</span></li>
        <li><strong>2. Escoge fecha y hora</strong><span>El sistema oculta horarios ya ocupados.</span></li>
        <li><strong>3. Confirma tu reserva</strong><span>Revísala en la sección Mis reservas.</span></li>
      </ul>

      <h2>Información de la parroquia</h2>
      <div class="tarjeta info">
        <dl>
          <dt>Dirección</dt>
          <dd>{{ datos.parroquia.direccion }}</dd>
          <dt>Teléfono</dt>
          <dd>{{ datos.parroquia.telefono }}</dd>
        </dl>
      </div>
    </section>
  `,
})
export class InicioComponent {
  constructor(public datos: DatosService) {}
}