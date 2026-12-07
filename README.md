# Iglesia Santísimo Rosario · Plataforma de reservas (Fase I)

Proyecto Integrador · Programación y Plataformas Web · UPS.
Aplicación web **Angular 19 + Firebase** (Authentication + Cloud Firestore + Hosting).

**Integrantes:** _(completar)_ · **Contexto:** Iglesia Santísimo Rosario · **Versión:** etiqueta `fase-1`
**URL publicada:** _(completar)_ · **Repositorio:** _(completar)_

## 1. Versiones
Node 20+ · npm 10+ · Angular 19.2 · Firebase JS SDK 10 · Firebase CLI (`npm i -g firebase-tools`)

## 2. Instalación y ejecución
```bash
npm install
cp src/environments/environment.example.ts src/environments/environment.ts   # y pega tu config de Firebase
npm start          # http://localhost:4200
npm run build      # genera dist/iglesia-reservas/browser
```

## 3. Configurar Firebase
1. Crea un proyecto en https://console.firebase.google.com.
2. **Authentication → Método de acceso**: activa **Correo/contraseña** y **Google** (elige un correo de soporte).
3. **Firestore Database → Crear base de datos** (modo producción).
4. **Configuración del proyecto → Tus apps → Web**: copia el objeto de configuración a `src/environments/environment.ts`.
5. Publica las reglas: `firebase login && firebase use --add && firebase deploy --only firestore:rules`.

## 3.1 Banner, video y datos de contacto
Todo está en `src/app/core/parroquia.ts`:
- **Banner:** copia tu foto a la carpeta `public/` (ej. `public/banner.jpg`) y escribe `banner: 'banner.jpg'`.
- **Video:** copia el archivo a `public/` (ej. `public/video.mp4`) y escribe `video: 'video.mp4'`. Mejor si pesa menos de 50 MB.
- Dirección, teléfono, correo y horario también se cambian ahí.

## 4. Asignación controlada del administrador
El registro público **siempre** crea clientes y las reglas impiden que un usuario cambie su rol.
1. Regístrate en la app con el correo que será administrador.
2. En la consola de Firebase → Firestore → `usuarios` → documento con ese UID → cambia el campo `rol` de `CLIENTE` a `ADMIN`.
3. Cierra sesión y vuelve a ingresar. Aparecerá «Administración».

Luego, en **Administración** crea los servicios (Misa, Bautizo), el lugar (Templo, que atiende los dos) y su horario (07:00 a 18:00).

## 5. Publicar
```bash
npm run build
firebase deploy --only hosting     # firebase.json ya reescribe todas las rutas a index.html
```
Comprueba abrir directamente `/servicios` y `/mis-reservas` y recargar.

## 6. Estructura
```
prototipo-html/        Prototipo HTML/CSS/JS inicial (evidencia de fundamentos)
docs/                  Diseño, usabilidad, declaración de IA
firestore.rules        Reglas de seguridad por rol y propiedad
src/app/core/          Servicios (Firebase), modelos, guards, utilidades de tiempo
src/app/pages/         Componentes de visitante/cliente
src/app/pages/admin/   Componentes de administración
```

## 7. Dónde está cada cosa (útil para la sustentación)
| Tema | Archivo |
|---|---|
| Registro, login (correo y Google), rol | `core/auth.service.ts`, `pages/login|registro.component.ts` |
| Protección de rutas | `core/guards.ts`, `app.routes.ts` |
| Horarios libres | `core/disponibilidad.service.ts → horariosDisponibles` |
| **Regla anti-solapamiento** | `core/reservas.service.ts → crear` + `docs/DISENO.md §7` |
| Cancelación | `core/reservas.service.ts → cancelar` |
| Permisos reales | `firestore.rules` |

## 8. Demo sugerida
1. Visitante ve servicios y horarios; intenta reservar → pide ingresar.
2. Cliente A (con Google) reserva 10:00; el horario desaparece. Intenta otro que se cruce → no aparece/rechazado.
3. Cliente A cancela → el horario vuelve. Recarga y abre desde otro navegador: persiste.
4. Cliente B no ve las reservas de A (probar en consola o con otra cuenta).
5. Admin filtra por fecha/estado, cancela y marca atendida.

## 9. Limitaciones conocidas
Ver `docs/DISENO.md §8`. Pendiente del equipo: datos reales de la parroquia, bocetos, revisión de usabilidad, declaración de IA, URL publicada.

## 10. Git
Commits pequeños y descriptivos; etiqueta de entrega: `git tag fase-1`. No subas `environment.ts` con claves si prefieres mantenerlo privado.
