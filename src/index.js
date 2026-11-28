const { obtenerConfiguracion } = require("./config/entorno");
const {
  conectarBD,
  desconectarBD,
  mostrarError,
} = require("./config/base-datos");
const { crearServicioReservas } = require("./servicios/reservas");
const { crearApp } = require("./app");

async function iniciar() {
  try {
    const configuracion = obtenerConfiguracion();

    await conectarBD();
    console.log("Conexion a MongoDB Atlas establecida.");

    const servicioReservas = crearServicioReservas();
    const app = crearApp(servicioReservas, configuracion);

    const servidor = app.listen(configuracion.puerto, () => {
      console.log(
        `Servidor iniciado en el puerto ${configuracion.puerto} [Entorno: ${configuracion.nodeEnv}]`,
      );
    });

    servidor.on("error", async (error) => {
      mostrarError("No se pudo abrir el puerto.", error);
      await desconectarBD();
      process.exit(1);
    });

    let cerrando = false;
    async function cerrar(senal) {
      if (cerrando) return;
      cerrando = true;
      console.log(`Se recibio ${senal}. Cerrando...`);
      servidor.close(async () => {
        await desconectarBD();
        console.log("Servidor y conexion cerrados.");
        process.exit(0);
      });
    }
    process.on("SIGINT", () => cerrar("SIGINT"));
    process.on("SIGTERM", () => cerrar("SIGTERM"));
  } catch (error) {
    mostrarError("Error al iniciar el servidor.", error);
    await desconectarBD();
    process.exit(1);
  }
}

iniciar();
