const mongoose = require("mongoose");

// Reseña de una reserva: vive en MongoDB, pero apunta a datos de PostgreSQL (ver docs/ERD_poliglota.png)
const reviewSchema = new mongoose.Schema(
  {
    // P1.1 · una sola reseña por reserva: campo obligatorio y único
    bookingId: {
      type: Number,
      required: [true, "La reserva es obligatoria"],
      unique: true,
    },
    // P1.2 · userId sale del token; travelerName es una copia del nombre de PostgreSQL
    userId: {
      type: Number,
      required: [true, "El usuario es obligatorio"],
    },
    travelerName: {
      type: String,
      required: [true, "El nombre del viajero es obligatorio"],
      trim: true,
    },
    // P1.3 · referencia DENTRO de MongoDB al catálogo de tours
    tour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tour",
      required: [true, "El tour es obligatorio"],
    },
    // P1.4 · escala de 1 a 5 y validación propia de entero
    rating: {
      type: Number,
      required: [true, "La calificación es obligatoria"],
      min: [1, "La calificación mínima es 1"],
      max: [5, "La calificación máxima es 5"],
      validate: {
        validator: Number.isInteger,
        message: "La calificación debe ser un número entero",
      },
    },
    // P1.5 · comentario opcional con tope de longitud
    comment: {
      type: String,
      maxlength: [300, "El comentario no puede superar 300 caracteres"],
    },
    // P1.6 · etiquetas permitidas (enum por elemento del arreglo)
    tags: [
      {
        type: String,
        enum: {
          values: ["guia-experto", "puntual", "paisajes", "seguro", "caro"],
          message: "La etiqueta {VALUE} no es válida",
        },
      },
    ],
  },
  { timestamps: true }, // createdAt y updatedAt automáticos
);

// P1.7 · reseñas de un tour, las más nuevas primero
reviewSchema.index({ tour: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
