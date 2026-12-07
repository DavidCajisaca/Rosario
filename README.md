# Iglesia Santísimo Rosario · Plataforma de reservas (Fase I)

Proyecto Integrador · Programación y Plataformas Web · UPS.
Aplicación web **Angular 19 + Firebase** (Authentication + Cloud Firestore).

**Integrantes:** Dennis Cajisaca 
 **Tema:** Iglesia Santísimo Rosario 
  **Versión:** etiqueta fase-4
**URL publicada:** https://rosario-indol.vercel.app 
**Repositorio:** https://github.com/DavidCajisaca/Rosario

## 1. Versiones
Node 20+ · npm 10+ · Angular 19.2 · Firebase JS SDK 10 · Firebase CLI (`npm i -g firebase-tools`)

## 2. Instalación y ejecución
```bash
npm install
cp src/environments/environment.example.ts src/environments/environment.ts   
npm start          # http://localhost:4200
npm run build      # genera dist/iglesia-reservas/browser
```

## 3. Configurar Firebase
1. Crea un proyecto en https://console.firebase.google.com.
2. **Authentication → Método de acceso**: activa **Correo/contraseña** y **Google**.
3. **Firestore Database → Crear base de datos** .
4. **Configuración del proyecto → Tus apps → Web**.


## 4. Procedimiento de acceso y asignación controlada de roles
El sistema maneja tres niveles de acceso:

Visitante: consulta la página de inicio, el catálogo de servicios y los horarios disponibles sin iniciar sesión.

Cliente (CLIENTE): inicia sesión con correo/contraseña o Google, agenda reservas, consulta su historial y puede cancelar sus propias reservas confirmadas.

Administrador (ADMIN): gestiona todas las reservas (marcar como atendidas o cancelar) y administra recursos y servicios parroquiales.

## 5. Despliegue en Firebase Hosting
npm run build
firebase deploy --only hosting
El archivo firebase.json redirige todas las rutas a index.html para soportar la navegación
SPA de Angular al recargar rutas como /servicios, /mis-reservas o /admin.

## 6. Estructura
```
prototipo-html/       # Prototipo HTML/CSS/JS inicial (evidencia de fundamentos)
docs/                 # Diseño, usabilidad, declaración de IA
firestore.rules       # Reglas de seguridad por rol y propiedad
src/
     index.html                   # Documento HTML raíz de la SPA
    styles.scss                  # Estilos globales responsivos y del banner
    environments/                # Plantilla y configuración de entorno de Firebase
     app/
         firebase.ts              # Inicialización de Firebase App, Auth y Firestore
         datos.service.ts         # Servicio centralizado (Auth, catálogo, disponibilidad, reservas y admin)
         app.component.ts         # Estructura principal, cabecera y navegación responsiva
         app.routes.ts            # Definición de rutas de la aplicación
         app.config.ts            # Configuración de proveedores de Angular
         inicio.component.ts      # Vista de inicio con banner, pasos e información parroquial
         servicios.component.ts   # Listado público de servicios disponibles
         detalle-servicio.component.ts # Selección de fecha, cálculo de horarios libres y reserva
         mis-reservas.component.ts     # Consulta y cancelación de reservas del cliente
         login.component.ts       # Inicio de sesión (correo/contraseña y Google)
         registro.component.ts    # Registro de nuevos clientes
         admin.component.ts       # Panel administrativo de reservas, recursos y servicios
```
## 8. Evidencias del proyecto

# 1 Vista desde visitante
![alt text](image.png)
![alt text](<Captura de pantalla 2026-12-06 224346.png>)
![alt text](<Captura de pantalla 2026-12-06 224352.png>)

# 2 vista desde admin 
![alt text](<Captura de pantalla 2026-12-06 224440.png>)
![alt text](<Captura de pantalla 2026-12-06 224429.png>)
![alt text](<Captura de pantalla 2026-12-06 224424.png>)
![alt text](<Captura de pantalla 2026-12-06 224413.png>)

# 3 vista desde usuario
![alt text](<Captura de pantalla 2026-12-06 224452.png>)
![alt text](<Captura de pantalla 2026-12-06 224457.png>)
![alt text](<Captura de pantalla 2026-12-06 224823.png>)
![alt text](<Captura de pantalla 2026-12-06 224828.png>)


# 9. Escenarios de prueba (datos ficticios cargados)
Visitante: navega por Inicio y Servicios; al intentar confirmar una reserva el sistema solicita iniciar sesión.
![alt text](image-1.png)

Reserva disponible (Cliente): selecciona un servicio, elige fecha y hora libre y confirma; el horario desaparece automáticamente de la disponibilidad en tiempo real.
![alt text](image-2.png)

Escenario ocupado / anti-solapamiento: otro usuario intenta reservar el mismo recurso en un horario que se cruza; el horario ya no figura disponible y el sistema rechaza cualquier cruce.
![alt text](image-3.png)

Cancelación y persistencia: el cliente cancela desde Mis reservas, el horario vuelve a quedar libre de inmediato y los cambios persisten tras recargar o abrir en otro navegador.

Administración: un usuario con rol ADMIN cambia estados (ATENDIDA una vez finalizado el horario / CANCELADA), crea o elimina recursos y servicios sin reservas activas.