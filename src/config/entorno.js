function obtenerConfiguracion() {
  const puertoRaw = process.env.PORT || "3000";
  const puerto = Number(puertoRaw);

  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    throw new Error(
      `El puerto especificado (${puertoRaw}) no es valido. Debe ser un numero entero entre 1 y 65535.`,
    );
  }

  const nodeEnv = process.env.NODE_ENV || "development";

  return {
    puerto,
    nodeEnv,
  };
}

function obtenerUriMongo() {
  const uri = (process.env.MONGODB_URI || "").trim();

  if (!uri) {
    throw new Error(
      "Fallo de configuracion: MONGODB_URI esta ausente o vacia.",
    );
  }

  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    throw new Error(
      "Fallo de configuracion: MONGODB_URI tiene un prefijo incorrecto (se esperaba mongodb+srv:// o mongodb://).",
    );
  }

  return uri;
}

module.exports = {
  obtenerConfiguracion,
  obtenerUriMongo,
};
