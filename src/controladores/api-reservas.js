const { ErrorEntrada } = require("../errores");

function crearControladorApiReservas(servicioReservas) {
  return {
    async listarApi(req, res) {
      const permitidos = ["sala", "orden", "pagina", "limite"];

      for (const nombre of Object.keys(req.query)) {
        if (!permitidos.includes(nombre)) {
          throw new ErrorEntrada(`El parametro ${nombre} no esta permitido.`);
        }
      }

      let sala;
      if (req.query.sala !== undefined) {
        if (typeof req.query.sala !== "string") {
          throw new ErrorEntrada("El parametro sala debe ser un solo texto.");
        }
        sala = req.query.sala.trim();
        if (sala === "") {
          throw new ErrorEntrada("El parametro sala no puede estar vacio.");
        }
      }

      let orden = "estudiante";
      if (req.query.orden !== undefined) {
        if (typeof req.query.orden !== "string") {
          throw new ErrorEntrada("El parametro orden debe ser un solo texto.");
        }
        orden = req.query.orden.trim();
        const ordenesValidos = ["estudiante", "personas-asc", "personas-desc"];
        if (!ordenesValidos.includes(orden)) {
          throw new ErrorEntrada(
            "El orden debe ser estudiante, personas-asc o personas-desc.",
          );
        }
      }

      let pagina = 1;
      if (req.query.pagina !== undefined) {
        if (typeof req.query.pagina !== "string") {
          throw new ErrorEntrada("El parametro pagina debe ser un solo texto.");
        }
        pagina = Number(req.query.pagina);
        if (!Number.isInteger(pagina) || pagina < 1 || pagina > 1000) {
          throw new ErrorEntrada("La pagina debe ser un entero de 1 a 1000.");
        }
      }

      let limite = 2;
      if (req.query.limite !== undefined) {
        if (typeof req.query.limite !== "string") {
          throw new ErrorEntrada("El parametro limite debe ser un solo texto.");
        }
        limite = Number(req.query.limite);
        if (!Number.isInteger(limite) || limite < 1 || limite > 20) {
          throw new ErrorEntrada("El limite debe ser un entero de 1 a 20.");
        }
      }

      const resultado = await servicioReservas.consultar({
        sala,
        orden,
        pagina,
        limite,
      });
      res.json(resultado);
    },

    validarId(req, res, next, id) {
      if (!servicioReservas.esIdValido(id)) {
        return next(new ErrorEntrada("El id no tiene un formato valido."));
      }
      next();
    },

    async obtener(req, res) {
      const reserva = await servicioReservas.obtenerPorId(req.params.id);
      if (!reserva) {
        return res.status(404).json({ error: "Reserva no encontrada." });
      }

      res.json(reserva);
    },

    async crear(req, res) {
      const reserva = await servicioReservas.crear(req.datosReserva);
      res.status(201).location(`/api/reservas/${reserva.id}`).json(reserva);
    },

    async reemplazar(req, res) {
      const reserva = await servicioReservas.reemplazar(
        req.params.id,
        req.datosReserva,
      );
      if (!reserva) {
        return res.status(404).json({ error: "Reserva no encontrada." });
      }
      res.json(reserva);
    },

    async actualizarParcial(req, res) {
      const reserva = await servicioReservas.actualizarParcial(
        req.params.id,
        req.datosReserva,
      );
      if (!reserva) {
        return res.status(404).json({ error: "Reserva no encontrada." });
      }
      res.json(reserva);
    },

    async eliminar(req, res) {
      const eliminada = await servicioReservas.eliminar(req.params.id);
      if (!eliminada) {
        return res.status(404).json({ error: "Reserva no encontrada." });
      }
      res.status(204).end();
    },
  };
}

module.exports = {
  crearControladorApiReservas,
};
