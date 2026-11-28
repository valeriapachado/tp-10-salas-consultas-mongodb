const { ocultarCredenciales } = require("../config/base-datos");

function manejarErrores(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let estado = 500;
  let mensaje = "Error interno del servidor.";
  let detalles;

  if (error.name === "ErrorEntrada") {
    estado = 400;
    mensaje = error.message;
  } else if (error.name === "ValidationError") {
    estado = 400;
    mensaje = "La reserva no es valida.";
    detalles = Object.values(error.errors).map((e) => e.message);
  } else if (error.type === "entity.parse.failed") {
    estado = 400;
    mensaje = "El JSON enviado esta mal formado.";
  }

  if (estado === 500) {
    console.error(
      `Error inesperado (${error.name}): ${ocultarCredenciales(error.message)}`,
    );
  }

  if (req.originalUrl.startsWith("/api")) {
    const cuerpo = { error: mensaje };
    if (detalles) cuerpo.detalles = detalles;
    return res.status(estado).json(cuerpo);
  }

  res.status(estado).render("error", {
    titulo: estado === 500 ? "Error del servidor" : "Solicitud invalida",
    mensaje,
  });
}

module.exports = {
  manejarErrores,
};
