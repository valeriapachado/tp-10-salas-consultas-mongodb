const mongoose = require("mongoose");

const reservaSchema = new mongoose.Schema(
  {
    estudiante: {
      type: String,
      required: [true, "El estudiante es obligatorio"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "El email es obligatorio"],
      trim: true,
      match: [/@/, "El email debe contener un @"],
    },
    sala: {
      type: String,
      required: [true, "La sala es obligatoria"],
      enum: {
        values: ["Sala Norte", "Sala Sur", "Sala Multimedia"],
        message: "Sala no permitida: {VALUE}",
      },
    },
    fecha: {
      type: String,
      required: [true, "La fecha es obligatoria"],
      trim: true,
    },
    turno: {
      type: String,
      required: [true, "El turno es obligatorio"],
      enum: {
        values: ["Mañana", "Tarde", "Noche"],
        message: "Turno no permitido: {VALUE}",
      },
    },
    personas: {
      type: Number,
      required: [true, "La cantidad de personas es obligatoria"],
      min: [1, "Debe haber al menos 1 persona"],
      max: [6, "No puede haber mas de 6 personas"],
      validate: {
        validator: Number.isInteger,
        message: "La cantidad de personas debe ser un numero entero",
      },
    },
    estado: {
      type: String,
      enum: {
        values: ["pendiente", "confirmada"],
        message: "Estado no permitido: {VALUE}",
      },
      default: "pendiente",
    },
  },
  {
    collection: "reservas",
    versionKey: false,
  },
);

module.exports = mongoose.model("Reserva", reservaSchema);
