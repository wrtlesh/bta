// Realistic seeded hotel data for demo purposes
import { HotelOption } from '@/core/state/types';

// 5 varied hotels near Berlin Mitte (workshop venue area)
// Range: budget hostel → luxury 5-star; 0.3–3.0 km from venue; €55–€220/night
const HOTEL_POOL: Omit<HotelOption, 'reason' | 'totalPrice'>[] = [
  // 1. Luxury — closest to venue, premium price, full amenities
  { id: 'ht-001', name: 'Radisson Blu Berlin', starRating: 5, pricePerNight: 220, distanceToVenue: 0.3, address: 'Karl-Liebknecht-Str. 3, Berlin', amenities: ['WiFi', 'Breakfast', 'Gym', 'Spa', 'Pool', 'Concierge'] },
  // 2. Upper-mid — walking distance, good amenities, strong price-quality
  { id: 'ht-002', name: 'NH Collection Berlin Mitte', starRating: 4, pricePerNight: 155, distanceToVenue: 0.5, address: 'Leipziger Straße 106, Berlin', amenities: ['WiFi', 'Breakfast', 'Gym', 'Restaurant'] },
  // 3. Mid-range — solid business hotel, slightly farther, great value
  { id: 'ht-003', name: 'Holiday Inn Express Alexanderplatz', starRating: 3, pricePerNight: 98, distanceToVenue: 1.2, address: 'Stresemann Str. 49, Berlin', amenities: ['WiFi', 'Breakfast', 'Fitness Room'] },
  // 4. Budget-friendly — design hotel, compact rooms, urban location
  { id: 'ht-004', name: 'Motel One Berlin-Mitte', starRating: 3, pricePerNight: 79, distanceToVenue: 1.8, address: 'Grunerstraße 19, Berlin', amenities: ['WiFi', 'Bar', 'Lounge'] },
  // 5. Ultra-budget — basic but clean, farthest from venue
  { id: 'ht-005', name: 'a&o Hostel Berlin Hauptbahnhof', starRating: 2, pricePerNight: 55, distanceToVenue: 3.0, address: 'Lehrter Str. 12, Berlin', amenities: ['WiFi', 'Shared Kitchen'] },
];

export function getHotelPool(): Omit<HotelOption, 'reason' | 'totalPrice'>[] {
  return HOTEL_POOL;
}
