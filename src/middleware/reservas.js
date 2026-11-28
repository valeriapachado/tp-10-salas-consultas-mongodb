const { ErrorEntrada } = require("../errores");

const salasPermitidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];
const turnosPermitidos = ["Mañana", "Tarde", "Noche"];
const camposTexto = ["estudiante", "email", "sala", "fecha", "turno"];
const estadosPermitidos = ["pendiente", "confirmada"];

const camposCreacion = [...camposTexto, "personas"];
const camposReemplazo = [...camposCreacion, "estado"];
const camposParciales = ["personas", "estado"];

function prepararAreaReservas(req, res, next) {
  res.locals.seccion = "Reservas de salas";
  next();
}

function esObjetoPlano(body) {
  return Boolean(body) && typeof body === "object" && !Array.isArray(body);
}

function normalizarPersonas(valor) {
  let numero;
  if (typeof valor === "number") {
    numero = valor;
  } else if (typeof valor === "string") {
    const texto = valor.trim();
    if (!/^[+-]?\d+(\.\d+)?$/.test(texto)) {
      return { error: "El campo personas debe ser un numero." };
    }
    numero = Number(texto);
  } else {
    return { error: "El campo personas debe ser un numero." };
  }

  if (!Number.isFinite(numero)) {
    return { error: "El campo personas debe ser un numero finito." };
  }
  if (!Number.isInteger(numero)) {
    return { error: "El campo personas debe ser un numero entero." };
  }
  if (numero < 1 || numero > 6) {
    return { error: "El campo personas debe estar entre 1 y 6." };
  }
  return { valor: numero };
}

function normalizarTexto(campo, valor) {
  if (typeof valor !== "string") {
    return { error: `El campo ${campo} es obligatorio y debe ser texto.` };
  }
  if (valor.trim() === "") {
    return { error: `El campo ${campo} no puede estar vacio.` };
  }
  return { valor: valor.trim() };
}

function normalizarEstado(valor) {
  if (typeof valor !== "string") {
    return { error: "El campo estado debe ser texto." };
  }
  if (!estadosPermitidos.includes(valor)) {
    return { error: "El campo estado debe ser pendiente o confirmada." };
  }
  return { valor };
}

function revisarCuerpo(body, camposAdmitidos) {
  if (!esObjetoPlano(body) || Object.keys(body).length === 0) {
    return { error: "Falta el cuerpo de la solicitud." };
  }
  const desconocidos = Object.keys(body).filter(
    (campo) => !camposAdmitidos.includes(campo),
  );
  if (desconocidos.length > 0) {
    return {
      error: `Campos no admitidos: ${desconocidos.join(", ")}. Se admiten: ${camposAdmitidos.join(", ")}.`,
    };
  }
  return {};
}

function extraerDatosReserva(body) {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).length === 0
  ) {
    return { error: "Falta el cuerpo de la solicitud." };
  }

  const datos = {};

  for (const campo of camposTexto) {
    const valor = body[campo];
    if (typeof valor !== "string") {
      return { error: `El campo ${campo} es obligatorio y debe ser texto.` };
    }
    if (valor.trim() === "") {
      return { error: `El campo ${campo} no puede estar vacio.` };
    }
    datos[campo] = valor.trim();
  }

  const personas = normalizarPersonas(body.personas);
  if (personas.error) return { error: personas.error };
  datos.personas = personas.valor;

  return { datos };
}

function valoresParaFormulario(body) {
  const valores = {};
  const campos = [...camposTexto, "personas"];
  for (const campo of campos) {
    const valor = body ? body[campo] : "";
    valores[campo] =
      typeof valor === "string" || typeof valor === "number" ? valor : "";
  }
  return valores;
}

function extraerReemplazo(body) {
  const cuerpo = revisarCuerpo(body, camposReemplazo);
  if (cuerpo.error) return cuerpo;

  const datos = {};
  for (const campo of camposReemplazo) {
    if (!Object.hasOwn(body, campo)) {
      return { error: `El campo ${campo} es obligatorio en un reemplazo.` };
    }
  }
  for (const campo of camposTexto) {
    const r = normalizarTexto(campo, body[campo]);
    if (r.error) return r;
    datos[campo] = r.valor;
  }
  const personas = normalizarPersonas(body.personas);
  if (personas.error) return personas;
  datos.personas = personas.valor;

  const estado = normalizarEstado(body.estado);
  if (estado.error) return estado;
  datos.estado = estado.valor;

  return { datos };
}

function extraerCambioParcial(body) {
  const cuerpo = revisarCuerpo(body, camposParciales);
  if (cuerpo.error) return cuerpo;

  const datos = {};
  if (Object.hasOwn(body, "personas")) {
    const personas = normalizarPersonas(body.personas);
    if (personas.error) return personas;
    datos.personas = personas.valor;
  }
  if (Object.hasOwn(body, "estado")) {
    const estado = normalizarEstado(body.estado);
    if (estado.error) return estado;
    datos.estado = estado.valor;
  }
  return { datos };
}

function validarReservaApi(req, res, next) {
  const resultado = extraerDatosReserva(req.body);
  if (resultado.error) {
    return next(new ErrorEntrada(resultado.error));
  }
  req.datosReserva = resultado.datos;
  next();
}

function validarReemplazoApi(req, res, next) {
  const resultado = extraerReemplazo(req.body);
  if (resultado.error) {
    return next(new ErrorEntrada(resultado.error));
  }
  req.datosReserva = resultado.datos;
  next();
}

function validarCambioParcialApi(req, res, next) {
  const resultado = extraerCambioParcial(req.body);
  if (resultado.error) {
    return next(new ErrorEntrada(resultado.error));
  }
  req.datosReserva = resultado.datos;
  next();
}

module.exports = {
  prepararAreaReservas,
  extraerDatosReserva,
  extraerReemplazo,
  extraerCambioParcial,
  normalizarPersonas,
  valoresParaFormulario,
  validarReservaApi,
  validarReemplazoApi,
  validarCambioParcialApi,
  salasPermitidas,
  turnosPermitidos,
  estadosPermitidos,
};
