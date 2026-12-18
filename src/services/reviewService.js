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
  // P3.3 · 1) el id debe tener formato de ObjectId y existir en el catálogo
  if (!tourRepository.isValidId(tourId)) throw httpError(400, "Id de tour inválido");
  if (!(await tourRepository.existsById(tourId))) throw httpError(404, "El tour no existe");

  // 2) paginación: limit siempre dentro del rango permitido
  const page = toPositiveInt(query.page, "page", 1);
  const limit = Math.min(toPositiveInt(query.limit, "limit", DEFAULT_LIMIT), MAX_LIMIT);

  // 3) "-campo" → descendente; "campo" → ascendente
  const sort = query.sort === undefined ? "-createdAt" : String(query.sort);
  const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
  const sortOrder = sort.startsWith("-") ? -1 : 1;
  if (!SORTABLE_FIELDS.includes(sortField)) {
    throw httpError(400, `Solo se puede ordenar por: ${SORTABLE_FIELDS.join(", ")}`);
  }

  // 4) página y total en paralelo, con el mismo filtro por tour
  const [data, total] = await Promise.all([
    reviewRepository.findPageByTour(tourId, { sortField, sortOrder, skip: (page - 1) * limit, limit }),
    reviewRepository.countByTour(tourId),
  ]);

  return { data, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { createReview, listTourReviews };
