let contadorSolicitud = 0;

function identificarSolicitud(req, res, next) {
  contadorSolicitud++;
  const num = String(contadorSolicitud).padStart(4, "0");
  res.locals.solicitudId = `BIB-${num}`;
  next();
}

function medirDuracion(req, res, next) {
  const inicio = Date.now();
  res.on("finish", () => {
    const duracion = Date.now() - inicio;
    console.log(
      `ID: ${res.locals.solicitudId} | Metodo: ${req.method} | URL: ${req.originalUrl} | Estado: ${res.statusCode} | Duracion: ${duracion}ms`,
    );
  });
  next();
}

module.exports = {
  identificarSolicitud,
  medirDuracion,
};
