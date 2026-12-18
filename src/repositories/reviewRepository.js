// REPOSITORIO de reseñas · MongoDB
// Es el ÚNICO archivo que usa el modelo Review: la sintaxis de MongoDB ($in, sort, skip, limit) solo se escribe aquí.
const Review = require("../models/review");

// P2.1 · create(data): crea la reseña · findByBooking(bookingId): busca la reseña de una reserva (o null)
const create = async (data) => Review.create(data);
const findByBooking = async (bookingId) => Review.findOne({ bookingId });

// MISMO filtro para la página y para el total: solo las reseñas de ese tour
const byTour = (tourId) => ({ tour: tourId });

// P3.1 · filtra → ordena → salta → limita; proyección sin datos internos.
// Al ordenar por rating se desempata con _id para que las páginas no se repitan ni se omitan.
const findPageByTour = async (tourId, { sortField, sortOrder, skip, limit }) => {
  const sort = sortField === "rating" ? { rating: sortOrder, _id: 1 } : { [sortField]: sortOrder };
  return Review.find(byTour(tourId)).sort(sort).select("-__v -userId").skip(skip).limit(limit);
};

// P3.2 · el total usa exactamente el mismo filtro que la página
const countByTour = async (tourId) => Review.countDocuments(byTour(tourId));

module.exports = { create, findByBooking, findPageByTour, countByTour };
