import { Injectable } from '@angular/core';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

import { auth, db } from './firebase';

export interface Recurso {
  id: string;
  nombre: string;
  tipo: string;
  activo: boolean;
}

export interface Servicio {
  id: string;
  nombre: string;
  descripcion: string;
  duracionMin: number;
  recursoId: string;
  recurso: string;
  tipoRecurso: string;
  activo: boolean;
}

export interface Reserva {
  id: string;
  servicioId: string;
  servicioNombre: string;
  clienteId: string;
  recursoId: string;
  recurso: string;
  duracionMin: number;
  fecha: string; 
  hora: string;  
  usuario: string;
  estado: 'CONFIRMADA' | 'CANCELADA' | 'ATENDIDA';
  inicioMs: number;
  finMs: number;
}

interface Ocupacion {
  id: string;
  recursoId: string;
  inicioMs: number;
  finMs: number;
}

@Injectable({ providedIn: 'root' })
export class DatosService {
  parroquia = {
    nombre: 'Iglesia Santisimo Rosario',
    direccion: 'Av. Principal 123',
    telefono: '0983110206',
    zonaHoraria: 'America/Guayaquil',
    horaInicio: 7 * 60,
    horaFin: 18 * 60,
  };

  tiposRecurso: string[] = ['Sacerdote', 'Templo'];
  recursos: Recurso[] = [];
  servicios: Servicio[] = [];
  reservas: Reserva[] = [];
  ocupaciones: Ocupacion[] = [];

  usuarioFirebase: User | null = null;
  usuarioActual: { uid: string; nombre: string; email: string; rol: 'admin' | 'usuario' } | null = null;

  private stopReservas?: () => void;

  constructor() {
    this.escucharCatalogoPublico();
    this.escucharSesion();
  }

  get autenticado(): boolean {
    return this.usuarioActual !== null;
  }

  get esAdmin(): boolean {
    return this.usuarioActual?.rol === 'admin';
  }

  private escucharCatalogoPublico(): void {
    onSnapshot(collection(db, 'recursos'), snap => {
      this.recursos = snap.docs
        .map(d => ({
          id: d.id,
          nombre: d.data()['nombre'] || '',
          tipo: d.data()['tipo'] || 'Templo',
          activo: d.data()['activo'] !== false,
        }))
        .filter(r => r.activo);

      for (const r of this.recursos) {
        if (!this.tiposRecurso.includes(r.tipo)) {
          this.tiposRecurso.push(r.tipo);
        }
      }
    });

    onSnapshot(collection(db, 'servicios'), snap => {
      this.servicios = snap.docs
        .map(d => ({
          id: d.id,
          nombre: d.data()['nombre'] || '',
          descripcion: d.data()['descripcion'] || '',
          duracionMin: Number(d.data()['duracionMin'] || 30),
          recursoId: d.data()['recursoId'] || '',
          recurso: d.data()['recurso'] || d.data()['recursoNombre'] || d.data()['espacio'] || '',
tipoRecurso: d.data()['tipoRecurso'] || d.data()['tipo'] || 'Recurso',
          activo: d.data()['activo'] !== false,
        }))
        .filter(s => s.activo);
    });

    onSnapshot(collection(db, 'ocupaciones'), snap => {
      this.ocupaciones = snap.docs.map(d => {
        const data = d.data();
        const ini: Timestamp | undefined = data['inicio'];
        const fin: Timestamp | undefined = data['fin'];
        return {
          id: d.id,
          recursoId: data['recursoId'] || '',
          inicioMs: ini ? ini.toMillis() : 0,
          finMs: fin ? fin.toMillis() : 0,
        };
      });
    });
  }

  private escucharSesion(): void {
    onAuthStateChanged(auth, async user => {
      this.usuarioFirebase = user;
      this.stopReservas?.();
      this.reservas = [];

      if (!user) {
        this.usuarioActual = null;
        return;
      }

      const ref = doc(db, 'usuarios', user.uid);
      const snap = await getDoc(ref);

      let nombre = user.displayName || user.email || 'Usuario';
      let rolFirestore = 'CLIENTE';

      if (snap.exists()) {
        nombre = snap.data()['nombre'] || nombre;
        rolFirestore = snap.data()['rol'] || 'CLIENTE';
      } else {
        await setDoc(ref, {
          nombre,
          email: user.email || '',
          rol: 'CLIENTE',
          creadoEn: Timestamp.now(),
        });
      }

      this.usuarioActual = {
        uid: user.uid,
        nombre,
        email: user.email || '',
        rol: rolFirestore === 'ADMIN' ? 'admin' : 'usuario',
      };

      this.escucharReservas();
    });
  }

  private escucharReservas(): void {
    this.stopReservas?.();
    if (!this.usuarioActual) return;

    const refReservas = collection(db, 'reservas');
    const consulta = this.esAdmin
      ? refReservas
      : query(refReservas, where('clienteId', '==', this.usuarioActual.uid));

    this.stopReservas = onSnapshot(
      consulta,
      snap => {
        this.reservas = snap.docs.map(d => {
          const data = d.data();
          const ini: Timestamp | undefined = data['inicio'];
          const fin: Timestamp | undefined = data['fin'];
          const inicioMs = ini ? ini.toMillis() : 0;
          const finMs = fin ? fin.toMillis() : 0;
          const fechaObj = new Date(inicioMs);
          const fecha = data['fecha'] || fechaObj.toISOString().slice(0, 10);
          const hora =
            data['hora'] ||
            `${String(fechaObj.getHours()).padStart(2, '0')}:${String(fechaObj.getMinutes()).padStart(2, '0')}`;

          return {
            id: d.id,
            servicioId: data['servicioId'] || '',
            servicioNombre: data['servicioNombre'] || '',
            clienteId: data['clienteId'] || '',
            recursoId: data['recursoId'] || '',
            recurso: data['recurso'] || '',
            duracionMin: Number(data['duracionMin'] || 30),
            fecha,
            hora,
            usuario: data['usuario'] || '',
            estado: (data['estado'] || 'CONFIRMADA') as Reserva['estado'],
            inicioMs,
            finMs,
          };
        });
      },
      err => {
        console.error('Error al escuchar reservas en Firestore:', err);
      }
    );
  }

  async loginCorreo(correo: string, clave: string): Promise<string> {
    try {
      await signInWithEmailAndPassword(auth, correo, clave);
      return '';
    } catch (e: any) {
      return e?.message || 'No se pudo iniciar sesión.';
    }
  }

  async registroCorreo(nombre: string, correo: string, clave: string): Promise<string> {
    try {
      const cred = await createUserWithEmailAndPassword(auth, correo, clave);
      await setDoc(doc(db, 'usuarios', cred.user.uid), {
        nombre: nombre.trim(),
        email: correo.trim(),
        rol: 'CLIENTE',
        creadoEn: Timestamp.now(),
      });
      return '';
    } catch (e: any) {
      return e?.message || 'No se pudo crear la cuenta.';
    }
  }

  async loginConGoogle(): Promise<string> {
    try {
      const res = await signInWithPopup(auth, new GoogleAuthProvider());
      const user = res.user;
      const ref = doc(db, 'usuarios', user.uid);
      const snap = await getDoc(ref);

      if (!snap.exists()) {
        await setDoc(ref, {
          nombre: user.displayName || user.email || 'Usuario',
          email: user.email || '',
          rol: 'CLIENTE',
          creadoEn: Timestamp.now(),
        });
      }
      return '';
    } catch (e: any) {
      return e?.message || 'No se pudo continuar con Google.';
    }
  }

  async logout(): Promise<void> {
    await signOut(auth);
  }

  aMinutos(hora: string): number {
    const [h, m] = hora.split(':').map(Number);
    return h * 60 + m;
  }

  aHora(minutos: number): string {
    const h = String(Math.floor(minutos / 60)).padStart(2, '0');
    const m = String(minutos % 60).padStart(2, '0');
    return `${h}:${m}`;
  }

  private construirRangoMs(fecha: string, minutosInicio: number, duracionMin: number): { iniMs: number; finMs: number } {
    const [anio, mes, dia] = fecha.split('-').map(Number);
    const ini = new Date(anio, mes - 1, dia, Math.floor(minutosInicio / 60), minutosInicio % 60, 0, 0);
    const fin = new Date(ini.getTime() + duracionMin * 60000);
    return { iniMs: ini.getTime(), finMs: fin.getTime() };
  }

  horasDisponibles(servicio: Servicio, fecha: string): string[] {
    if (!fecha) return [];
    const libres: string[] = [];
    const ahoraMs = Date.now();

    for (let m = this.parroquia.horaInicio; m + servicio.duracionMin <= this.parroquia.horaFin; m += 30) {
      const { iniMs, finMs } = this.construirRangoMs(fecha, m, servicio.duracionMin);
      if (iniMs <= ahoraMs) continue;

      const choca = this.ocupaciones.some(oc => {
        if (oc.recursoId !== servicio.recursoId) return false;
        return iniMs <= oc.finMs && finMs >= oc.inicioMs;
      });

      if (!choca) libres.push(this.aHora(m));
    }

    return libres;
  }

  async crearReserva(servicio: Servicio, fecha: string, hora: string): Promise<string> {
    if (!this.usuarioActual) return 'Debes iniciar sesión para reservar.';
    if (!fecha || !hora) return 'Elige una fecha y una hora.';

    const minInicio = this.aMinutos(hora);
    const { iniMs, finMs } = this.construirRangoMs(fecha, minInicio, servicio.duracionMin);

    if (iniMs <= Date.now()) {
      return 'La hora elegida ya pasó.';
    }

    const ocupado = this.ocupaciones.some(
      oc => oc.recursoId === servicio.recursoId && iniMs <= oc.finMs && finMs >= oc.inicioMs
    );
    if (ocupado) {
      return 'Ese horario ya no está disponible.';
    }

    try {
      const reservaRef = doc(collection(db, 'reservas'));
      const ocupacionRef = doc(db, 'ocupaciones', reservaRef.id);
      const batch = writeBatch(db);

      batch.set(reservaRef, {
        servicioId: servicio.id,
        servicioNombre: servicio.nombre,
        clienteId: this.usuarioActual.uid,
        usuario: this.usuarioActual.nombre,
        recursoId: servicio.recursoId,
        recurso: servicio.recurso,
        duracionMin: servicio.duracionMin,
        fecha,
        hora,
        inicio: Timestamp.fromMillis(iniMs),
        fin: Timestamp.fromMillis(finMs),
        estado: 'CONFIRMADA',
      });

      batch.set(ocupacionRef, {
        recursoId: servicio.recursoId,
        inicio: Timestamp.fromMillis(iniMs),
        fin: Timestamp.fromMillis(finMs),
      });

      await batch.commit();
      return '';
    } catch (e: any) {
      return e?.message || 'No se pudo guardar la reserva.';
    }
  }

  yaFinalizo(reserva: Reserva): boolean {
    return Date.now() >= reserva.finMs;
  }

  async cambiarEstado(id: string, estado: Reserva['estado']): Promise<string> {
    const r = this.reservas.find(x => x.id === id);
    if (!r) return 'Reserva no encontrada.';
    if (estado === 'ATENDIDA' && !this.yaFinalizo(r)) {
      return 'Solo se puede marcar como atendida después de terminar.';
    }

    try {
      const reservaRef = doc(db, 'reservas', id);

      if (estado === 'CANCELADA') {
        const batch = writeBatch(db);
        batch.update(reservaRef, {
          estado: 'CANCELADA',
          canceladaEn: Timestamp.now(),
        });
        batch.delete(doc(db, 'ocupaciones', id));
        await batch.commit();
      } else {
        await updateDoc(reservaRef, {
          estado: 'ATENDIDA',
          atendidaEn: Timestamp.now(),
        });
      }
      return '';
    } catch (e: any) {
      return e?.message || 'No se pudo actualizar el estado.';
    }
  }

  async agregarServicio(nombre: string, descripcion: string, duracionMin: number, recurso: Recurso): Promise<string> {
    try {
      const ref = doc(collection(db, 'servicios'));
      await setDoc(ref, {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || 'Servicio parroquial.',
        duracionMin,
        recursoId: recurso.id,
        recurso: recurso.nombre,
        tipoRecurso: recurso.tipo,
        activo: true,
      });
      return '';
    } catch (e: any) {
      return e?.message || 'No se pudo crear el servicio.';
    }
  }

  async agregarRecurso(nombre: string, tipo: string): Promise<string> {
    const n = nombre.trim();
    const t = tipo.trim();
    if (!n || !t) return 'Completa nombre y tipo.';

    try {
      const ref = doc(collection(db, 'recursos'));
      await setDoc(ref, {
        nombre: n,
        tipo: t,
        activo: true,
      });
      if (!this.tiposRecurso.includes(t)) {
        this.tiposRecurso.push(t);
      }
      return '';
    } catch (e: any) {
      return e?.message || 'No se pudo agregar el recurso.';
    }
  }

  async eliminarRecurso(recurso: Recurso): Promise<boolean> {
    const enUso = this.servicios.some(s => s.recursoId === recurso.id || s.recurso === recurso.nombre);
    if (enUso) return false;

    try {
      await deleteDoc(doc(db, 'recursos', recurso.id));
      return true;
    } catch (e) {
      console.error('Error al borrar recurso en Firestore:', e);
      return false;
    }
  }

  async eliminarServicio(id: string): Promise<boolean> {
    const tieneReservas = this.reservas.some(r => r.servicioId === id && r.estado !== 'CANCELADA');
    if (tieneReservas) return false;

    try {
      await deleteDoc(doc(db, 'servicios', id));
      return true;
    } catch (e) {
      console.error('Error al borrar servicio en Firestore:', e);
      return false;
    }
  }

}