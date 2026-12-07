import { Routes } from '@angular/router';
import { InicioComponent } from './inicio.component';
import { ServiciosComponent } from './servicios.component';
import { DetalleServicioComponent } from './detalle-servicio.component';
import { MisReservasComponent } from './mis-reservas.component';
import { LoginComponent } from './login.component';
import { RegistroComponent } from './registro.component';
import { AdminComponent } from './admin.component';

export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'servicios', component: ServiciosComponent },
  { path: 'servicios/:id', component: DetalleServicioComponent },
  { path: 'mis-reservas', component: MisReservasComponent },
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'admin', component: AdminComponent },
  { path: '**', redirectTo: '' },
];