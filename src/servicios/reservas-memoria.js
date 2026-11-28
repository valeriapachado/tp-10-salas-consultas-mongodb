function crearServicioReservas(datosIniciales = []) {
  let reservas = [...datosIniciales];
  let contadorId =
    reservas.length > 0 ? Math.max(...reservas.map((r) => r.id)) : 0;

  return {
    obtenerTodas() {
      return reservas;
    },
    obtenerPorId(id) {
      const idNum = Number(id);
      return reservas.find((r) => r.id === idNum) || null;
    },
    contar() {
      return reservas.length;
    },
    crear(datosReserva) {
      contadorId++;
      const nuevaReserva = {
        id: contadorId,
        ...datosReserva,
      };
      reservas.push(nuevaReserva);
      return nuevaReserva;
    },
  };
}

module.exports = {
  crearServicioReservas,
};
