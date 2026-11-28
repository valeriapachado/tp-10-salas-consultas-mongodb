const {
  conectarBD,
  desconectarBD,
  mostrarError,
} = require("../src/config/base-datos");
const Reserva = require("../src/modelos/reserva");

const datosReserva = {
  estudiante: "Valentina Suarez",
  email: "valentina@estudiante.edu.ar",
  sala: "Sala Norte",
  fecha: "2026-11-23",
  turno: "Tarde",
  personas: 4,
};

async function main() {
  try {
    await conectarBD();

    const reserva = new Reserva(datosReserva);
    const guardada = await reserva.save();

    console.log(
      `Reserva guardada. _id: ${String(guardada._id)} (estado: ${guardada.estado})`,
    );
  } catch (error) {
    if (error.name === "ValidationError") {
      console.error(`Reserva rechazada (${error.name}). Campos a revisar:`);
      for (const [campo, detalle] of Object.entries(error.errors)) {
        console.error(`  - ${campo} [${detalle.kind}]: ${detalle.message}`);
      }
    } else {
      mostrarError("No se pudo crear la reserva.", error);
    }
    process.exitCode = 1;
  } finally {
    await desconectarBD();
  }
}

main();
