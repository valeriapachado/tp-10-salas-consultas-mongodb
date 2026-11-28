const assert = require("node:assert/strict");
const {
  extraerDatosReserva,
  extraerReemplazo,
  extraerCambioParcial,
  normalizarPersonas,
} = require("../src/middleware/reservas");

const completa = {
  estudiante: "  Ana Ejemplo  ",
  email: " ana@example.com ",
  sala: "Sala Norte",
  fecha: "2026-10-28",
  turno: "Mañana",
  personas: 2,
  estado: "confirmada",
};

let pruebas = 0;
function probar(nombre, funcion) {
  funcion();
  pruebas++;
  console.log(`ok - ${nombre}`);
}

function sin(campo) {
  const copia = { ...completa };
  delete copia[campo];
  return copia;
}
function con(campo, valor) {
  return { ...completa, [campo]: valor };
}

probar("PUT valido normaliza texto (trim) y conserva siete campos", () => {
  const r = extraerReemplazo(completa);
  assert.equal(r.error, undefined);
  assert.equal(Object.keys(r.datos).length, 7);
  assert.equal(r.datos.estudiante, "Ana Ejemplo");
  assert.equal(r.datos.email, "ana@example.com");
  assert.equal(r.datos.estado, "confirmada");
});

probar("PUT incompleto: cada campo ausente da error (sin default)", () => {
  for (const campo of Object.keys(completa)) {
    assert.ok(extraerReemplazo(sin(campo)).error, `falta ${campo}`);
  }
});

probar("PUT rechaza _id, operadores y campos desconocidos", () => {
  assert.ok(extraerReemplazo(con("_id", "000000000000000000000000")).error);
  assert.ok(extraerReemplazo(con("$set", { personas: 1 })).error);
  assert.ok(extraerReemplazo(con("otro", 1)).error);
  assert.ok(extraerReemplazo(JSON.parse('{"__proto__": {"x": 1}}')).error);
});

probar("PUT rechaza cuerpos ausentes, arreglos y valores no objeto", () => {
  for (const cuerpo of [undefined, null, {}, [], [completa], "texto", 5]) {
    assert.ok(extraerReemplazo(cuerpo).error);
  }
});

probar("PUT rechaza texto vacio y tipos incorrectos en campos de texto", () => {
  assert.ok(extraerReemplazo(con("estudiante", "   ")).error);
  assert.ok(extraerReemplazo(con("fecha", "")).error);
  assert.ok(extraerReemplazo(con("sala", { $ne: "x" })).error);
  assert.ok(extraerReemplazo(con("email", ["a@b"])).error);
  assert.ok(extraerReemplazo(con("turno", 3)).error);
});

probar("estado invalido (enum, tipo) se rechaza en PUT y PATCH", () => {
  for (const estado of ["cancelada", "", "Confirmada", 1, true, null, {}]) {
    assert.ok(extraerReemplazo(con("estado", estado)).error, String(estado));
    assert.ok(extraerCambioParcial({ estado }).error, String(estado));
  }
});

probar(
  "personas invalidas: 0, 7, 2.5, true, arreglo, objeto, null, texto",
  () => {
    const malas = [0, 7, -1, 2.5, true, false, [], [2], {}, { a: 1 }, null];
    malas.push("", "   ", "abc", "2.5", "0", "7", "Infinity", "1e1", "0x3");
    for (const personas of malas) {
      assert.ok(
        normalizarPersonas(personas).error,
        `personas=${JSON.stringify(personas)}`,
      );
      assert.ok(extraerReemplazo(con("personas", personas)).error);
      assert.ok(extraerCambioParcial({ personas }).error);
      assert.ok(extraerDatosReserva(con("personas", personas)).error);
    }
  },
);

probar("personas validas: numero o texto numerico entre 1 y 6", () => {
  for (const [entrada, esperado] of [
    [1, 1],
    [6, 6],
    ["3", 3],
    [" 4 ", 4],
    ["5.0", 5],
  ]) {
    assert.equal(normalizarPersonas(entrada).valor, esperado);
  }
});

probar("PATCH valido: solo personas, solo estado o ambos", () => {
  assert.deepEqual(extraerCambioParcial({ personas: 3 }).datos, {
    personas: 3,
  });
  assert.deepEqual(extraerCambioParcial({ personas: "3" }).datos, {
    personas: 3,
  });
  assert.deepEqual(extraerCambioParcial({ estado: "pendiente" }).datos, {
    estado: "pendiente",
  });
  assert.deepEqual(
    extraerCambioParcial({ personas: 2, estado: "confirmada" }).datos,
    { personas: 2, estado: "confirmada" },
  );
});

probar("PATCH vacio, campo extra, _id y $set se rechazan", () => {
  assert.ok(extraerCambioParcial({}).error);
  assert.ok(extraerCambioParcial(undefined).error);
  assert.ok(extraerCambioParcial([]).error);
  assert.ok(extraerCambioParcial({ personas: 2, sala: "Sala Sur" }).error);
  assert.ok(extraerCambioParcial({ sala: "Sala Sur" }).error);
  assert.ok(extraerCambioParcial({ _id: "x", personas: 2 }).error);
  assert.ok(extraerCambioParcial({ $set: { personas: 2 } }).error);
  assert.ok(extraerCambioParcial({ personas: 2, $inc: { personas: 1 } }).error);
});

probar("POST conserva seis campos e ignora estado y _id del cliente", () => {
  const r = extraerDatosReserva(completa);
  assert.equal(r.error, undefined);
  assert.deepEqual(Object.keys(r.datos).sort(), [
    "email",
    "estudiante",
    "fecha",
    "personas",
    "sala",
    "turno",
  ]);
  assert.equal(r.datos.estado, undefined);
  assert.equal(r.datos._id, undefined);
});

console.log(`\n${pruebas} grupos de pruebas correctos.`);
