# TP 10 - Consultas de reservas paso a paso

## 1. De donde sale esta carpeta

Copie el TP 09 terminado (`tp-09-salas-crud-mongodb`) y lo renombre a `tp-10-salas-consultas-mongodb`. El TP 09 quedo como estaba. No copie `.git`, `node_modules` ni mi `.env`. Cambie solo el nombre en `package.json` / `package-lock.json` y la base en `.env.example` (ahora `reservas_salas_u10`).

Lo unico nuevo es que `GET /api/reservas` ahora acepta filtro, orden, paginas y devuelve un objeto en vez de un arreglo. El CRUD (POST, GET por id, PUT, PATCH, DELETE), las vistas HTML y `/estado` siguen igual.

## 2. Como instalarlo y correrlo

Versiones que use: Node.js `v24.14.0` (`node -v`), npm `11.9.0` (`npm -v`), Express 4, Mongoose 9 (las del lockfile), Atlas Free M0 (confirmado, clúster en la nube con base `reservas_salas_u10`).

1. `npm ci`
2. Copiar la plantilla: `copy .env.example .env` (Windows) o `cp .env.example .env`
3. Editar `.env` y poner mi URI de Atlas. La base tiene que ser `reservas_salas_u10` y la coleccion `reservas`. El `.env` no se entrega.
4. `npm run check`
5. `node --env-file=.env scripts/comprobar-conexion.js`
6. `node --env-file=.env src/index.js` (o `npm start`)

DNS: sigue el ajuste de la unidad 7 en `src/config/base-datos.js` (`dns.setServers(["8.8.8.8", "1.1.1.1"])`). No hizo falta ningun otro ajuste de red; conecto directamente a MongoDB Atlas.

## 3. Que hice, paso por paso

Toque solo tres archivos de `src` (mas la ruta, que cambia un nombre):

- `src/servicios/reservas.js`: agregue `consultar(opciones)`.
- `src/controladores/api-reservas.js`: agregue `listarApi` (la `listar` vieja se reemplazo).
- `src/rutas/api-reservas.js`: el `GET /` ahora llama a `listarApi`.

`obtenerTodas` se queda para el HTML (`/reservas`) y `contar` para `/estado`, asi que esas dos paginas siguen mostrando todo igual que antes.

**Paso 1 - filtro por sala.** En el servicio el filtro empieza vacio (`{}`) y solo si llega `sala` se agrega `filtro.sala` con el texto recortado (`trim`). Es igualdad exacta, no busca por pedazos. En el controlador la sala tiene que ser un solo texto y no puede quedar vacia; si viene repetida o como objeto (`sala[$ne]=x`) da 400.

**Paso 2 - orden.** Solo hay tres: `estudiante` (por defecto), `personas-asc` y `personas-desc`. El servidor traduce cada una a un objeto de `sort` y siempre agrega `_id` ascendente al final para desempatar. El texto que manda el cliente nunca va directo a `sort`.

**Paso 3 - paginas.** `pagina` (por defecto 1, de 1 a 1000) y `limite` (por defecto 2, de 1 a 20). Primero chequeo que sea un solo texto, despues lo paso con `Number` y verifico `Number.isInteger` y el rango, con `if` explicitos. En el servicio: `salto = (pagina - 1) * limite`, `countDocuments(filtro)` y despues `find(filtro)` con `sort`, `skip`, `limit` y `lean`. Si piden una pagina que no existe devuelve 200 con `datos` vacio (no 404 y no la ajusto a la ultima).

**Paso 4 - campos.** En `consultar` el `find` lleva `select` con `estudiante email sala fecha turno personas estado`. El `_id` viene siempre y lo usa `aObjeto` para armar `id`; en la respuesta no aparece ni `_id` ni `__v`. El cliente no puede mandar `select` (da 400 como cualquier parametro desconocido).

## 4. Contrato final de GET /api/reservas

| Parametro | Regla | Si falla |
| --- | --- | --- |
| `sala` | texto, no vacio, igualdad exacta despues de trim | 400 |
| `orden` | `estudiante` (defecto), `personas-asc`, `personas-desc` | 400 |
| `pagina` | entero de 1 a 1000 (defecto 1) | 400 |
| `limite` | entero de 1 a 20 (defecto 2) | 400 |
| cualquier otro (`select`, etc.) | no permitido | 400 |
| parametro repetido | no permitido | 400 |

Respuesta 200 (solo estas cinco claves):

```json
{
  "datos": [],
  "pagina": 1,
  "limite": 2,
  "total": 0,
  "paginas": 0
}
```

`datos` tiene las reservas con `id` y los siete campos (`estudiante`, `email`, `sala`, `fecha`, `turno`, `personas`, `estado`). `total` cuenta todas las coincidencias y `paginas` es `Math.ceil(total / limite)`.

Lo que no cambio: `GET /api/reservas/:id`, POST (201 y Location), PUT, PATCH, DELETE (204), ID mal formado 400, ID ausente 404, rutas `/api` desconocidas 404 JSON y errores inesperados 500 sin secretos.

## 5. Datos de prueba

La base tiene que tener seis reservas, cargadas con seis POST separados (no hay semillas al arrancar). Son los de la consigna: Ana, Bruno, Carla y Diego en Sala Norte (2, 1, 2 y 3 personas), Elena en Sala Sur (1) y Fabian en Sala Multimedia (4), todos con la misma fecha y turno, con emails `@example.com`. Datos ficticios.

IDs que quedaron guardados:
1. Ana Ejemplo (`Sala Norte`, `2` personas): `6b0a86eed7f2c1922a4cd41c`
2. Bruno Ejemplo (`Sala Norte`, `1` persona): `6b0a8705d7f2c1922a4cd41d`
3. Carla Ejemplo (`Sala Norte`, `2` personas): `6b0a8714d7f2c1922a4cd41e`
4. Diego Ejemplo (`Sala Norte`, `3` personas): `6b0a8724d7f2c1922a4cd41f`
5. Elena Ejemplo (`Sala Sur`, `1` persona): `6b0a8736d7f2c1922a4cd420`
6. Fabian Ejemplo (`Sala Multimedia`, `4` personas): `6b0a8743d7f2c1922a4cd421`

## 6. Pruebas en Postman

Dentro de `postman/` esta la coleccion **TP 10 - Reservas** (sin credenciales), con los seis POST de carga y los GET de cada caso. Se importa en Postman de escritorio. La variable `base_url` es `http://localhost:3000`. En los GET el Body va en `none`, en los POST es raw > JSON.

Resultados que tengo que anotar (lo esperado sale de la consigna; la columna "observado" la completo yo cuando lo pruebo):

| Caso | Esperado | Observado |
| --- | --- | --- |
| Sin params | 200, 2 reservas, pagina 1, limite 2, total 6, paginas 3 | 200 OK; devuelve 2 reservas (Ana y Bruno), `pagina: 1`, `limite: 2`, `total: 6`, `paginas: 3`. |
| `sala=Sala Norte` (limite 20) | 4 reservas | 200 OK; devuelve las 4 reservas de Sala Norte (Ana, Bruno, Carla y Diego), `total: 4`, `paginas: 1`. |
| `sala=Sala inexistente` | 200, `datos` vacio, total 0, paginas 0 | 200 OK; `datos: []`, `pagina: 1`, `limite: 2`, `total: 0`, `paginas: 0`. |
| Sala Norte + `orden=personas-asc` | personas 1, 2, 2, 3 | 200 OK; orden exacto: Bruno (`1`), Ana (`2`, id `...41c`), Carla (`2`, id `...41e`), Diego (`3`). |
| Sala Norte + `orden=personas-desc` | 3, 2, 2, 1 (mismos IDs) | 200 OK; orden exacto: Diego (`3`), Ana (`2`, id `...41c`), Carla (`2`, id `...41e`), Bruno (`1`). |
| Sala Norte, `personas-asc`, pagina 1, limite 2 | 2 reservas, total 4, paginas 2 | 200 OK; devuelve Bruno (`1`) y Ana (`2`), `pagina: 1`, `limite: 2`, `total: 4`, `paginas: 2`. |
| Igual con pagina 2 | otras 2 reservas, mismo total y paginas | 200 OK; devuelve Carla (`2`) y Diego (`3`), `pagina: 2`, `limite: 2`, `total: 4`, `paginas: 2`. |
| Sala Norte, pagina 3, limite 2 | 200, `datos` vacio, total 4, paginas 2 | 200 OK; `datos: []`, `pagina: 3`, `limite: 2`, `total: 4`, `paginas: 2`. |
| `pagina=0` / `pagina=1.5` | 400 | 400 Bad Request con mensaje JSON `{ "error": "..." }` en ambos casos. |
| `limite=21` | 400 | 400 Bad Request; rechaza el limite mayor a 20. |
| dos filas `pagina` | 400 | 400 Bad Request; rechaza parametro repetido como arreglo. |
| `sala` vacia / repetida | 400 | 400 Bad Request en ambos casos sin consultar MongoDB. |
| `orden=otro` / `select=email` | 400 | 400 Bad Request; rechaza criterio de orden y parametro desconocido `select`. |
| POST, GET id, PUT, PATCH, DELETE sobre una reserva de ejercicio | como en el TP 09 (anotar el nuevo total si cambia) | 201 al crear (total paso a 7), 200 en GET id / PUT / PATCH y 204 en DELETE (el total volvio a 6). |

Capturas o respuestas guardadas: `postman/TP10 - Reservas.postman_collection.json` (coleccion exportada con los ejemplos de carga y consulta).

Antes de que Postman mande los params hay que mirar la URL que arma (espacios como `%20`) y tener tildadas solo las filas que corresponden.

## 7. Continuidad y reinicio

- Formulario: 302 al crear, 400 con valores conservados si falla. Verificado: responde 302 al crear reserva valida y 400 manteniendo los campos ingresados cuando hay error de validacion.
- Inicio, CSS, listado, detalle, GET por id y `/estado` (cuenta real de MongoDB): Verificado: cargan los estilos en `/`, `/reservas` muestra el listado completo, `/reservas/:id` y `GET /api/reservas/:id` muestran el detalle y `/estado` informa `total: 6` desde Atlas.
- Los rechazos de consulta no escriben nada: el total no cambio despues de los 400. Verificado: tras probar todos los 400, `total` se mantuvo en `6`.
- Reinicio: cerre con Ctrl+C, volvi a iniciar y consulte el mismo ID sin cargar de nuevo. Verificado: al consultar `GET /api/reservas/6b0a86eed7f2c1922a4cd41c` tras reiniciar, los datos persistieron sin duplicados.
- `npm run check` sin errores: Verificado: `prettier --check` y `eslint` finalizaron con 0 errores y 0 advertencias.

## 8. Si sumaramos las salas: datos propios y referencia o embebido

Una sala tendria sus propios datos: nombre, capacidad maxima, piso o ubicacion, si tiene proyector y si esta habilitada. En cambio una reserva describe un uso puntual de esa sala: quien reserva, su email, la fecha, el turno, cuantas personas van y el estado. Creo que lo mas razonable seria una referencia: la reserva guardaria solo el id de la sala. Una sala se reserva muchas veces y sus datos pueden cambiar (por ejemplo la capacidad), y si estuvieran copiados dentro de cada reserva habria que corregirlos uno por uno y podrian quedar distintos entre si. Ademas el maximo de personas dependeria de la capacidad, y conviene que ese dato este en un solo lugar. Los datos embebidos tendrian sentido si fueran pocos, casi no cambiaran y siempre se leyeran junto con la reserva, o si quisiera guardar como era la sala el dia que se reservo. No implemente nada de esto: es solo la justificacion.

## 9. Notas

- En mi proyecto el servicio de MongoDB esta en `src/servicios/reservas.js` (no `reservas-mongo.js`) y el controlador de la API en `src/controladores/api-reservas.js`; el patron es el mismo: `consultar` en el servicio y `listarApi` en el controlador.
- No agregue paquetes, carpetas nuevas, busqueda aproximada, orden dinamico ni paginacion en el HTML.
- No hay secretos en el repositorio: `.env` y `node_modules` estan en `.gitignore` y `.env.example` solo tiene marcadores.