const {
  conectarBD,
  desconectarBD,
  mostrarError,
} = require("../src/config/base-datos");
const Reserva = require("../src/modelos/reserva");

async function main() {
  try {
    await conectarBD();

    const reservas = await Reserva.find();

    for (const reserva of reservas) {
      console.log(
        `${String(reserva._id)} | ${reserva.estudiante} | ${reserva.sala} | ${reserva.fecha} | ${reserva.turno} | ${reserva.personas} persona(s) | ${reserva.estado}`,
      );
    }
    console.log(`Cantidad de reservas recuperadas: ${reservas.length}`);
  } catch (error) {
    mostrarError("No se pudieron listar las reservas.", error);
    process.exitCode = 1;
  } finally {
    await desconectarBD();
  }
}

main();
