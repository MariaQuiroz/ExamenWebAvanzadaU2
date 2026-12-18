const bookingRepository = require("../repositories/bookingRepository");
const reviewRepository = require("../repositories/reviewRepository");
const tourRepository = require("../repositories/tourRepository");
const httpError = require("../utils/httpError");

// POST /api/reviews: crear en MongoDB validando PostgreSQL
const createReview = async (userId, { bookingId, rating, comment, tags } = {}) => {
  // P2.2 · las garantías entre bases las comprueba el servicio, en este orden
  const booking = await bookingRepository.findByIdWithUser(bookingId);
  if (!booking) throw httpError(404, "La reserva no existe");
  if (booking.userId !== Number(userId)) throw httpError(403, "La reserva no es tuya");
  if (!booking.tourId) throw httpError(409, "La reserva no tiene tour");
  if (await reviewRepository.findByBooking(booking.id)) {
    throw httpError(409, "Esta reserva ya tiene una reseña");
  }

  // userId y travelerName vienen del token y de PostgreSQL, nunca del body
  return reviewRepository.create({
    bookingId: booking.id,
    userId: Number(userId),
    travelerName: booking.user.name,
    tour: booking.tourId,
    rating,
    comment,
    tags,
  });
};

// GET /api/tours/:id/reviews?page=1&limit=10&sort=-createdAt
const SORTABLE_FIELDS = ["createdAt", "rating"];
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// "2" → 2; vacío → valor por defecto; "0", "-1", "abc" → 400
const toPositiveInt = (value, name, fallback) => {
  if (value === undefined) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw httpError(400, `${name} debe ser un entero positivo`);
  return n;
};

const listTourReviews = async (tourId, query = {}) => {
  // TODO P3.3 · 1) tourId con formato válido (400 "Id de tour inválido") y existente (404 "El tour no existe")
  //     2) page y limit con toPositiveInt (por defecto 1 y 10); limit nunca mayor que MAX_LIMIT
  //     3) sort por defecto "-createdAt"; solo SORTABLE_FIELDS (400 "Solo se puede ordenar por: createdAt, rating")
  //     4) Página y total EN PARALELO (Promise.all) → { data, total, page, limit, pages }
  throw httpError(501, "Pendiente: P3 · listar reseñas");
};

module.exports = { createReview, listTourReviews };
