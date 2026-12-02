export const daNangCenter = { latitude: 16.0608, longitude: 108.2234 };
export const daNangBounds = { west: 107.80, south: 15.85, east: 108.43, north: 16.24 };

export function isInDaNangMap({ latitude, longitude }) {
  return latitude >= daNangBounds.south && latitude <= daNangBounds.north &&
    longitude >= daNangBounds.west && longitude <= daNangBounds.east;
}

export function normalizePlaceName(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'd').trim();
}

const landmarks = [
  { name: 'Cầu Rồng', aliases: ['Dragon Bridge'], coordinate: daNangCenter },
  { name: 'Bãi biển Mỹ Khê', aliases: ['Mỹ Khê', 'My Khe Beach'], coordinate: { latitude: 16.0576, longitude: 108.2477 } },
  { name: 'Chợ Hàn', aliases: ['Han Market'], coordinate: { latitude: 16.0683, longitude: 108.2244 } },
  { name: 'Ngũ Hành Sơn', aliases: ['Marble Mountains'], coordinate: { latitude: 16.0037, longitude: 108.2639 } },
];

export function findDaNangLandmark(query) {
  return landmarks.find((place) =>
    [place.name, ...place.aliases].some((name) => normalizePlaceName(name) === query)
  );
}
