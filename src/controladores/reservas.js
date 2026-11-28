const {
  salasPermitidas,
  turnosPermitidos,
  extraerDatosReserva,
  valoresParaFormulario,
} = require("../middleware/reservas");

function crearControladorReservas(servicioReservas) {
  function mostrarFormulario(res, estado, error, valores) {
    res.status(estado).render("reservas/nueva", {
      titulo: "Nueva Reserva de Sala",
      error,
      valores,
      salasPermitidas,
      turnosPermitidos,
    });
  }

  return {
    mostrarInicio(req, res) {
      res.render("inicio", { titulo: "Inicio" });
    },

    async mostrarEstado(req, res) {
      res.json({
        servicio: "activo",
        reservas: await servicioReservas.contar(),
        solicitudId: res.locals.solicitudId,
      });
    },

    async listarReservas(req, res) {
      res.render("reservas/lista", {
        titulo: "Listado de Reservas",
        reservas: await servicioReservas.obtenerTodas(),
      });
    },

    mostrarFormularioNueva(req, res) {
      mostrarFormulario(res, 200, null, {});
    },

    async mostrarDetalle(req, res) {
      const id = req.params.id;
      const reserva = servicioReservas.esIdValido(id)
        ? await servicioReservas.obtenerPorId(id)
        : null;

      if (!reserva) {
        return res.status(404).render("no-encontrado", {
          titulo: "Reserva no encontrada",
          mensaje: "No existe una reserva con ese ID.",
        });
      }

      res.render("reservas/detalle", {
        titulo: "Detalle de Reserva",
        reserva,
      });
    },

    async crearReserva(req, res) {
      const valores = valoresParaFormulario(req.body);
      const resultado = extraerDatosReserva(req.body);

      if (resultado.error) {
        return mostrarFormulario(res, 400, resultado.error, valores);
      }

      try {
        await servicioReservas.crear(resultado.datos);
      } catch (error) {
        if (error.name === "ValidationError") {
          const mensajes = Object.values(error.errors).map((e) => e.message);
          return mostrarFormulario(res, 400, mensajes.join(". "), valores);
        }
        throw error;
      }

      res.redirect("/reservas");
    },
  };
}

module.exports = {
  crearControladorReservas,
};
