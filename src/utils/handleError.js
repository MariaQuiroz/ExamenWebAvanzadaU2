// Traduce los errores del servicio y de Mongoose a respuestas HTTP (lo usan todos los controladores)
const handleError = (res, error) => {
  if (error.statusCode) return res.status(error.statusCode).json({ error: error.message });
  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map((e) => e.message);
    return res.status(400).json({ error: "Datos inválidos", errors });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: "Esta reserva ya tiene una reseña" });
  }
  console.error(error);
  return res.status(500).json({ error: "Error interno del servidor" });
};

module.exports = handleError;
