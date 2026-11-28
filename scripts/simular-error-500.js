const http = require("node:http");
const { crearApp } = require("../src/app");

async function fallar() {
  throw new Error("fallo simulado con mongodb+srv://usuario:clave@host/base");
}

const servicioQueFalla = {
  esIdValido: () => true,
  obtenerTodas: fallar,
  consultar: fallar,
  obtenerPorId: fallar,
  contar: fallar,
  crear: fallar,
  reemplazar: fallar,
  actualizarParcial: fallar,
  eliminar: fallar,
};

const reservaCompleta = {
  estudiante: "Ana Ejemplo",
  email: "ana@example.com",
  sala: "Sala Norte",
  fecha: "2026-10-28",
  turno: "Mañana",
  personas: 2,
  estado: "confirmada",
};

const ID = "000000000000000000000000";

const casos = [
  { metodo: "GET", ruta: "/api/reservas" },
  { metodo: "GET", ruta: `/api/reservas/${ID}` },
  { metodo: "PUT", ruta: `/api/reservas/${ID}`, cuerpo: reservaCompleta },
  { metodo: "PATCH", ruta: `/api/reservas/${ID}`, cuerpo: { personas: 3 } },
  { metodo: "DELETE", ruta: `/api/reservas/${ID}` },
];

function enviar(puerto, caso) {
  return new Promise((resolver, rechazar) => {
    const texto = caso.cuerpo ? JSON.stringify(caso.cuerpo) : null;
    const opciones = {
      host: "localhost",
      port: puerto,
      path: caso.ruta,
      method: caso.metodo,
      headers: texto
        ? {
            "Content-Type": "application/json",
            "Content-Length": Buffer.byteLength(texto),
          }
        : {},
    };
    const peticion = http.request(opciones, (respuesta) => {
      let cuerpo = "";
      respuesta.on("data", (parte) => (cuerpo += parte));
      respuesta.on("end", () =>
        resolver({ estado: respuesta.statusCode, cuerpo }),
      );
    });
    peticion.on("error", rechazar);
    if (texto) peticion.write(texto);
    peticion.end();
  });
}

const app = crearApp(servicioQueFalla, { nodeEnv: "development" });

const servidor = app.listen(0, async () => {
  const puerto = servidor.address().port;
  let correcto = true;

  try {
    for (const caso of casos) {
      const { estado, cuerpo } = await enviar(puerto, caso);
      console.log(`${caso.metodo} ${caso.ruta} -> ${estado} ${cuerpo}`);

      const filtraSecretos = /clave|mongodb/.test(cuerpo);
      if (estado !== 500 || filtraSecretos) correcto = false;
    }
  } catch (error) {
    console.error("No se pudo completar la simulacion:", error.message);
    correcto = false;
  }

  if (!correcto) {
    console.error("La simulacion NO dio el resultado esperado.");
    process.exitCode = 1;
  } else {
    console.log("Todas las operaciones respondieron 500 sin secretos.");
  }
  servidor.close();
});
