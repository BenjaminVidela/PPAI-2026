# Tutorial de Prueba — CU36 Seguimiento de Bolsines

## 0. Levantar la base de datos (PostgreSQL con Docker)

Requisito: tener **Docker Desktop** instalado y abierto.

En la carpeta raíz del proyecto (donde está `docker-compose.yml`) ejecutar:

```
docker compose up -d
```

Esto levanta un PostgreSQL 16 en `localhost:5433` con:

| Dato | Valor |
|---|---|
| Base de datos | `ppai_cu36` |
| Usuario | `ppai` |
| Contraseña | `ppai` |
| Puerto en la PC | `5433` (para no chocar con un PostgreSQL instalado en Windows, que usa el 5432) |

Para verificar que está corriendo: `docker compose ps` (debe figurar como *healthy*).

La primera vez que arranca el backend, Hibernate crea las tablas a partir de las entidades
y `DataSeeder` carga los datos de prueba (comisiones médicas, empleados, usuarios, estados,
bolsines y sus cambios de estado). Las siguientes veces los datos ya están en la base.

- Detener la base: `docker compose down` (los datos se conservan).
- Borrar la base y volver a cargar los datos de prueba: `docker compose down -v` y luego `docker compose up -d`.

---

## 1. Arrancar el backend

Abrir una terminal en `backend` y ejecutar:

```
.\.maven\apache-maven-3.9.6\bin\mvn.cmd spring-boot:run
```

Esperar hasta ver en consola:

```
Started Cu36Application in X.XXX seconds
```

El backend queda corriendo en `http://localhost:8080`. **No cerrar esta terminal.**

---

## 2. Arrancar el frontend

Abrir **otra** terminal en `frontend` y ejecutar:

Primero (solo la primera vez):
```
npm install
```

Luego:

```
npm start
```

Esperar hasta ver:

```
Local: http://localhost:4200/
```

Abrir el navegador en **http://localhost:4200**

---

## 3. Escenarios de prueba

### Flujo principal

Usuario por defecto: **Juan Pérez** (`jperez` — EB, CM Buenos Aires Central)

1. La página carga con el usuario activo visible en el **chip del header**, los 3 bolsines enviados en el panel lateral izquierdo y sus 3 pines completos en el mapa.
2. Hacer clic en **"Actualizar"** en el header si se desea refrescar la consulta manualmente.
3. Hacer clic en cualquier tarjeta de bolsín o en un pin del mapa → el mapa se centra suavemente sobre el pin y aparece el **panel de detalle** arriba a la derecha con los datos completos y la pregunta integrada *"¿Desea enviar la ubicación actual del bolsín #N al GCM de [CM destino]?"*.
4. Hacer clic en **"Sí, enviar email"** → la pregunta se colapsa suavemente (el panel de detalle permanece abierto) y aparece un **toast de éxito** con el email del GCM destino y la fecha/hora.

> Para volver a abrir la pregunta sobre el mismo bolsín, hacer clic en **"Notificar al GCM destino"** dentro del panel de detalle.

---

### A1 — Sin bolsines enviados

1. Hacer clic en el **chip de usuario** en la barra superior (o usar teclado: flechas + `Enter`, o teclas `1` a `4` con el menú abierto).
2. Seleccionar **Carla Méndez (`cmendez`)** o **Luis García (`lgarcia`)**.
3. Se limpia automáticamente la selección, filtros y marcadores, aparece el toast informativo `Ahora estás como Carla Méndez (GCM, CM Rosario)` (o el usuario elegido) y se recarga la consulta.

> Resultado esperado: en el panel lateral aparece el estado vacío `No hay bolsines en estado Enviado para su comisión.` con el botón **"Cambiar de usuario"** (sin toast de error).

---

### A2 — Filtro sin resultados

1. Volver a **Juan Pérez (`jperez`)** desde el chip de usuario en el header.
2. En el buscador del panel lateral escribir `99999` en el campo de precinto (el filtro se aplica automáticamente al tipear y solo filtra la lista; los pines del mapa se mantienen).

> Resultado esperado: en el panel lateral aparece `No hay bolsines que coincidan con el filtro.` junto al botón **"Limpiar filtros"** (sin toast).

---

### A4 / A5 — EB cancela / No envía email

1. Con bolsines visibles, hacer clic en cualquier tarjeta o pin → se abre el **panel de detalle** con la pregunta de confirmación integrada (no en un modal).
2. Hacer clic en **"No, gracias"** (o presionar la tecla **`Esc`**).

> Resultado esperado: la pregunta se colapsa manteniendo visible el panel de detalle y aparece el toast de éxito `Consulta de seguimiento finalizada.`

---

## 4. Cambiar de usuario

El cambio de usuario de demostración se realiza directamente desde el **chip de usuario en el header** (arriba a la derecha):

- Hacer clic en el chip para abrir el menú desplegable y elegir otro usuario.
- Con el menú abierto también se puede navegar con flechas (`↑`/`↓`), confirmar con `Enter`, cerrar con `Esc` o seleccionar los primeros 4 usuarios presionando las teclas **`1` a `4`**.
- Al cambiar de usuario se limpia el estado local, se recarga la consulta automáticamente y se muestra un toast informativo con el usuario activo.

| Username | Nombre | Rol | Comisión Médica | Escenario de prueba |
|----------|--------|-----|-----------------|---------------------|
| `jperez` | Juan Pérez | EB (Encargado de Bolsines) | CM Buenos Aires Central | Flujo principal, A2, A4/A5 (3 bolsines enviados) |
| `mlopez` | María López | GCM (Gerente de CM) | CM Buenos Aires Central | Flujo principal con rol GCM (3 bolsines enviados) |
| `rfernandez` | Roberto Fernández | GCM (Gerente de CM) | CM Córdoba Capital | Flujo principal con otra comisión (1 bolsín enviado, #1004, hacia CM Buenos Aires Central) |
| `cmendez` | Carla Méndez | GCM (Gerente de CM) | CM Rosario | A1 — Sin bolsines enviados |
| `lgarcia` | Luis García | GCM (Gerente de CM) | CM Mendoza | A1 — Sin bolsines enviados |

> **Atajo clásico (compatibilidad):** el endpoint `GET http://localhost:8080/api/demo/login/{username}` sigue disponible desde el navegador; si se utiliza esa vía, volver luego a `http://localhost:4200` y recargar la página con **`F5`** (el botón *"Actualizar"* recarga los bolsines, pero no vuelve a consultar el chip de usuario).

---

## 5. Tema claro/oscuro y vista móvil

- **Tema claro / oscuro:** el botón de luna/sol en el header alterna entre tema claro y oscuro (incluyendo los paneles y el mapa). Arranca respetando la preferencia del sistema operativo y **recuerda la elección** del usuario en el navegador.
- **Vista móvil:** en pantallas angostas el panel lateral se convierte en un **panel inferior deslizable** (*bottom sheet*) con tres posiciones (mínima, media y expandida) controlables arrastrando el asa superior o tocándola. Al seleccionar un bolsín, el panel inferior se colapsa automáticamente para dejar espacio visible al mapa y al panel de detalle.

---

## 6. Requisitos y problemas comunes

- **JDK 17 y variable `JAVA_HOME`:** el backend requiere **JDK 17**. Si Maven muestra el error `No compiler is provided in this environment. Perhaps you are running on a JRE rather than a JDK?`, verificar que `JAVA_HOME` apunte a la carpeta de instalación de un JDK 17 (no a un JRE) y que `%JAVA_HOME%\bin` esté incluido en el `PATH`.
- **Puerto `8080` ocupado:** si Spring Boot falla al iniciar indicando que el puerto `8080` está en uso, cerrar cualquier ejecución previa del backend o liberar el proceso que escucha en ese puerto.
- **Error `ECONNREFUSED` en el frontend:** aparece en la terminal de Angular (y un toast de error en pantalla) si el backend no está corriendo en `http://localhost:8080`. Iniciar primero el backend y esperar el mensaje `Started Cu36Application`.
- **Mapa sin cargar (requiere internet):** los tiles del mapa se obtienen de OpenStreetMap (`tile.openstreetmap.org`), por lo que es necesaria conexión a internet para visualizar calles y etiquetas.
- **Cambio de tamaño en modo dispositivo del navegador:** si al activar el emulador móvil en DevTools o cambiar de resolución el panel inferior no aparece o el mapa queda desalineado, recargar la página con **`F5`**.
