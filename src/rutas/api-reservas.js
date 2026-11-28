const express = require("express");
const {
  validarReservaApi,
  validarReemplazoApi,
  validarCambioParcialApi,
} = require("../middleware/reservas");
const { atrapar } = require("../middleware/async");

function crearRouterApiReservas(controlador) {
  const router = express.Router();

  router.param("id", controlador.validarId);

  router.get("/", atrapar(controlador.listarApi));
  router.get("/:id", atrapar(controlador.obtener));
  router.post("/", validarReservaApi, atrapar(controlador.crear));
  router.put("/:id", validarReemplazoApi, atrapar(controlador.reemplazar));
  router.patch(
    "/:id",
    validarCambioParcialApi,
    atrapar(controlador.actualizarParcial),
  );
  router.delete("/:id", atrapar(controlador.eliminar));

  return router;
}

module.exports = {
  crearRouterApiReservas,
};
