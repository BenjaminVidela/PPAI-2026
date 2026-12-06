# Diseño de persistencia — CU36 Consultar seguimiento de bolsines

## Tecnologías

| Elemento | Tecnología |
|---|---|
| Base de datos | PostgreSQL 16 (contenedor Docker, `docker-compose.yml`) |
| Framework de persistencia | Spring Data JPA (especificación JPA implementada por Hibernate) |
| Driver | `org.postgresql:postgresql` |
| Creación del esquema | Hibernate, a partir de las anotaciones de las entidades (`spring.jpa.hibernate.ddl-auto=update`) |
| Datos iniciales | `config/DataSeeder.java` (se ejecuta al iniciar si la tabla `bolsin` está vacía) |

## Mapeo objeto-relacional

Cada clase de entidad del dominio se anotó con `@Entity` y se mapea a una tabla.
Cada tabla tiene una clave primaria `id` autogenerada (`@Id @GeneratedValue(strategy = IDENTITY)`).

| Clase | Tabla | Claves foráneas / relaciones |
|---|---|---|
| `Bolsin` | `bolsin` | `cm_origen_id` → `comision_medica` (`@ManyToOne`), `cm_destino_id` → `comision_medica` (`@ManyToOne`); `numero_bolsin` único |
| `CambioEstadoBolsin` | `cambio_estado_bolsin` | `bolsin_id` → `bolsin` (`@OneToMany` desde Bolsin, 1..*), `estado_id` → `estado` (`@ManyToOne`) |
| `Estado` | `estado` | — |
| `ComisionMedica` | `comision_medica` | `codigo` único; relación con sus empleados (`@OneToMany(mappedBy = "cm")`) |
| `Empleado` | `empleado` | `comision_medica_id` → `comision_medica`, `rol_id` → `rol` (`@ManyToOne`) |
| `Rol` | `rol` | — |
| `Usuario` | `usuario` | `empleado_id` → `empleado` (`@OneToOne`); `nombre` (username) único |

`Sesion` no se persiste: representa la sesión activa en memoria.

## Acceso a datos

Se definió un repositorio Spring Data JPA por entidad (`BolsinRepository`, `UsuarioRepository`,
`ComisionMedicaRepository`, `EmpleadoRepository`, `RolRepository`, `EstadoRepository`),
que heredan de `JpaRepository` y proveen las operaciones de alta, baja, modificación y consulta
sin escribir SQL. `DataRepository` es el punto de acceso que usan el `GestorSeguimiento` y los
controladores, y delega en esos repositorios, por lo que el gestor y el patrón Iterator no se
modificaron: el `GestorSeguimiento` obtiene los bolsines de la base de datos y los recorre con el
`IteradorBolsines`.

## Configuración de la conexión

`backend/src/main/resources/application.properties`:

```
spring.datasource.url=${DB_URL:jdbc:postgresql://localhost:5432/ppai_cu36}
spring.datasource.username=${DB_USER:ppai}
spring.datasource.password=${DB_PASSWORD:ppai}
```

Los valores por defecto coinciden con los del `docker-compose.yml`; se pueden cambiar con
variables de entorno sin modificar el código.
