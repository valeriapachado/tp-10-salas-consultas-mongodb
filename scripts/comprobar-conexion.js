const {
  conectarBD,
  desconectarBD,
  mostrarError,
} = require("../src/config/base-datos");
const mongoose = require("mongoose");

async function main() {
  try {
    await conectarBD();
    console.log(
      `Conexion establecida con Atlas (base: ${mongoose.connection.name}). No se crearon reservas.`,
    );
  } catch (error) {
    mostrarError("Fallo la conexion.", error);
    process.exitCode = 1;
  } finally {
    await desconectarBD();
  }
}

main();
