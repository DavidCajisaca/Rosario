import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatosService, Recurso, Reserva } from './datos.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule],
  template: `
   <section class="contenedor pagina">
  <h1>Administración</h1>

  @if (!datos.esAdmin) {
    <div class="tarjeta">
      <p>Acceso solo para administradores (requiere rol ADMIN en tu usuario de Firestore).</p>
    </div>
  } @else {
    @if (mensajeError) {
      <p class="error-campo">{{ mensajeError }}</p>
    }

    <h2>Reservas</h2>
    <div class="tabla-scroll">
      <table>
        <thead>
          <tr>
            <th>Servicio</th>
            <th>Fecha</th>
            <th>Hora</th>
            <th>Usuario</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          @for (r of datos.reservas; track r.id) {
            <tr>
              <td>{{ r.servicioNombre }}</td>
              <td>{{ r.fecha }}</td>
              <td>{{ r.hora }} ({{ r.duracionMin }} min)</td>
              <td>{{ r.usuario }}</td>
              <td>{{ r.estado }}</td>
              <td class="acciones-tabla">
                <button
                  type="button"
                  class="btn btn-primario btn-peq"
                  [disabled]="r.estado !== 'CONFIRMADA' || !datos.yaFinalizo(r)"
                  [title]="datos.yaFinalizo(r) ? 'Marcar como atendida' : 'Disponible cuando termine el horario'"
                  (click)="marcar(r, 'ATENDIDA')"
                >
                  Atendida
                </button>
                <button
                  type="button"
                  class="btn btn-peligro btn-peq"
                  [disabled]="r.estado !== 'CONFIRMADA'"
                  (click)="marcar(r, 'CANCELADA')"
                >
                  Cancelar
                </button>
              </td>
            </tr>
          } @empty {
            <tr>
              <td colspan="6" class="meta">No hay reservas registradas.</td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <h2>Nuevo servicio</h2>
    <form class="tarjeta formulario" (ngSubmit)="crearServicio()">
      <div class="fila-campos">
        <div class="campo">
          <label>Nombre</label>
          <input type="text" name="nombreServ" [(ngModel)]="nombreServ" required />
        </div>
        <div class="campo">
          <label>Duración (min)</label>
          <input type="number" name="duracion" [(ngModel)]="duracion" min="15" step="15" />
        </div>
        <div class="campo">
          <label>Recurso asignado</label>
          <select name="indiceRecurso" [(ngModel)]="indiceRecurso">
            @for (rec of datos.recursos; track rec.id) {
              @let i = $index;
              <option [ngValue]="i">
                {{ rec.tipo }}: {{ rec.nombre }}
              </option>
            }
          </select>
        </div>
      </div>
      <div class="campo">
        <label>Descripción</label>
        <input type="text" name="descServ" [(ngModel)]="descServ" />
      </div>
      <button type="submit" class="btn btn-primario">Agregar servicio</button>
    </form>

    <h2>Recursos</h2>
    <form class="tarjeta fila-campos" (ngSubmit)="crearRecurso()">
      <div class="campo">
        <label>Nombre del recurso</label>
        <input type="text" name="nuevoRec" [(ngModel)]="nuevoRec" placeholder="Ej. Padre Mateo o Capilla" required />
      </div>
      <div class="campo">
        <label>Tipo</label>
        <input
          type="text"
          name="tipoRec"
          list="lista-tipos"
          [(ngModel)]="tipoRec"
          placeholder="Sacerdote, Templo..."
          required
        />
        <datalist id="lista-tipos">
          @for (t of datos.tiposRecurso; track t) {
            <option [value]="t"></option>
          }
        </datalist>
      </div>
      <button type="submit" class="btn btn-primario">Agregar recurso</button>
    </form>

    <ul class="tarjeta lista-simple">
      @for (rec of datos.recursos; track rec.id) {
        <li class="fila-recurso">
          <span><strong>{{ rec.tipo }}:</strong> {{ rec.nombre }}</span>
          <button type="button" class="btn btn-peligro btn-peq" (click)="borrarRecurso(rec)">
            Eliminar
          </button>
        </li>
      } @empty {
        <li class="meta">No hay recursos registrados.</li>
      }
    </ul>

    <h2>Servicios</h2>
    <ul class="tarjeta lista-simple">
      @for (s of datos.servicios; track s.id) {
        <li class="fila-recurso">
          <span>
            <strong>{{ s.nombre }}</strong> ({{ s.duracionMin }} min · {{ s.tipoRecurso }}: {{ s.recurso }})
          </span>
          <button type="button" class="btn btn-peligro btn-peq" (click)="borrarServicio(s.id)">
            Eliminar
          </button>
        </li>
      } @empty {
        <li class="meta">No hay servicios registrados.</li>
      }
    </ul>
  }
</section>
  `,
})
export class AdminComponent {
  nombreServ = '';
  descServ = '';
  duracion = 30;
  indiceRecurso = 0;

  nuevoRec = '';
  tipoRec = 'Sacerdote';
  mensajeError = '';

  constructor(public datos: DatosService) {}


  async marcar(r: Reserva, estado: Reserva['estado']): Promise<void> {
    this.mensajeError = '';
    const err = await this.datos.cambiarEstado(r.id, estado);
    if (err) this.mensajeError = err;
  }

  async crearServicio(): Promise<void> {
    const rec: Recurso | undefined = this.datos.recursos[this.indiceRecurso];
    if (!this.nombreServ.trim() || !rec) return;

    this.mensajeError = '';
    const err = await this.datos.agregarServicio(
      this.nombreServ.trim(),
      this.descServ.trim() || 'Servicio parroquial.',
      this.duracion || 30,
      rec
    );
    if (err) {
      this.mensajeError = err;
    } else {
      this.nombreServ = '';
      this.descServ = '';
    }
  }

  async crearRecurso(): Promise<void> {
    if (!this.nuevoRec.trim() || !this.tipoRec.trim()) return;
    this.mensajeError = '';
    const err = await this.datos.agregarRecurso(this.nuevoRec, this.tipoRec);
    if (err) {
      this.mensajeError = err;
    } else {
      this.nuevoRec = '';
    }
  }

 async borrarRecurso(rec: Recurso): Promise<void> {
    this.mensajeError = '';
    const ok = await this.datos.eliminarRecurso(rec);
    if (!ok) {
      this.mensajeError = 'No se puede borrar porque está asignado a un servicio o hubo un error.';
    }
  }

  async borrarServicio(id: string): Promise<void> {
    this.mensajeError = '';
    const ok = await this.datos.eliminarServicio(id);
    if (!ok) {
      this.mensajeError = 'No se puede borrar porque tiene reservas registradas o hubo un error.';
    }
  }
}