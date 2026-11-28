const express = require("express");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");
const morgan = require("morgan");
const {
  identificarSolicitud,
  medirDuracion,
} = require("./middleware/solicitudes");
const { atrapar } = require("./middleware/async");
const { manejarErrores } = require("./middleware/errores");
const { crearControladorReservas } = require("./controladores/reservas");
const { crearControladorApiReservas } = require("./controladores/api-reservas");
const { crearRouterReservas } = require("./rutas/reservas");
const { crearRouterApiReservas } = require("./rutas/api-reservas");

function crearApp(servicioReservas, configuracion) {
  const app = express();
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "../views"));
  app.set("layout", "layouts/main");
  const formatoMorgan =
    configuracion.nodeEnv === "production" ? "combined" : "dev";
  app.use(morgan(formatoMorgan));
  app.use(identificarSolicitud);
  app.use(medirDuracion);
  app.use(expressLayouts);
  app.use(express.static(path.join(__dirname, "../public")));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());

  const controladorReservas = crearControladorReservas(servicioReservas);
  const controladorApi = crearControladorApiReservas(servicioReservas);

  app.get("/", controladorReservas.mostrarInicio);
  app.get("/estado", atrapar(controladorReservas.mostrarEstado));
  app.use("/reservas", crearRouterReservas(controladorReservas));

  app.use("/api/reservas", crearRouterApiReservas(controladorApi));
  app.use("/api", (req, res) => {
    res.status(404).json({ error: "Ruta de la API no encontrada." });
  });

  app.use((req, res) => {
    res.status(404).render("no-encontrado", {
      titulo: "Página no encontrada",
      mensaje: "La dirección solicitada no existe en el servidor.",
    });
  });

  app.use(manejarErrores);

  return app;
}

module.exports = {
  crearApp,
};
