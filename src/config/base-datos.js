const dns = require("node:dns");
const mongoose = require("mongoose");
const { obtenerUriMongo } = require("./entorno");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function conectarBD() {
  const uri = obtenerUriMongo();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
}

async function desconectarBD() {
  await mongoose.disconnect();
}

function ocultarCredenciales(texto) {
  return String(texto).replace(
    /mongodb(\+srv)?:\/\/[^\s@]*@\S*/gi,
    "mongodb$1://***",
  );
}

function describirError(error) {
  const cadena = [];
  let actual = error;
  while (actual && cadena.length < 5) {
    cadena.push(actual);
    actual = actual.cause || actual.reason;
  }

  const lineas = [];
  for (const item of cadena) {
    const partes = [`nombre: ${item.name || "desconocido"}`];
    if (item.code !== undefined) partes.push(`codigo: ${item.code}`);
    if (item.codeName) partes.push(`codeName: ${item.codeName}`);
    if (item.syscall) partes.push(`operacion: ${item.syscall}`);
    lineas.push(partes.join(" | "));
  }

  const dnsCodigos = [
    "ECONNREFUSED",
    "ENOTFOUND",
    "ETIMEOUT",
    "ESERVFAIL",
    "EREFUSED",
  ];
  const dnsError = cadena.find(
    (item) =>
      dnsCodigos.includes(item.code) && /^query/.test(item.syscall || ""),
  );
  const errorAuth = cadena.find(
    (item) => item.codeName === "AuthenticationFailed" || item.code === 18,
  );

  let categoria =
    "servidor o red (revisar IP permitida en Atlas y conectividad)";
  if (/Fallo de configuracion/.test(error.message)) categoria = "configuracion";
  else if (dnsError) categoria = "DNS (resolucion SRV/TXT)";
  else if (errorAuth) categoria = "autenticacion (usuario o clave)";

  return {
    categoria,
    detalle: lineas,
    mensaje: ocultarCredenciales(error.message),
  };
}

function mostrarError(prefijo, error) {
  const info = describirError(error);
  console.error(`${prefijo} [categoria: ${info.categoria}]`);
  for (const linea of info.detalle) console.error(`  - ${linea}`);
  console.error(`  mensaje: ${info.mensaje}`);
}

module.exports = {
  conectarBD,
  desconectarBD,
  describirError,
  mostrarError,
  ocultarCredenciales,
};
