import { HotelOption } from '@/core/state/types';
import { HotelOptionsCard } from './types';

export function buildHotelOptionsCard(
  options: HotelOption[],
  destination: string,
  nights: number,
  remainingBudget: number
): HotelOptionsCard {
  return {
    type: 'hotel-options',
    title: '🏨 Hotel Options',
    body: {
      destination,
      nights,
      remainingBudget,
      options: options.map(h => ({
        id: h.id,
        name: h.name,
        starRating: h.starRating,
        pricePerNight: h.pricePerNight,
        totalPrice: h.totalPrice,
        distanceToVenue: h.distanceToVenue,
        reason: h.reason,
      })),
    },
    actions: options.map(h => ({ id: h.id, label: 'Select', type: 'select' as const, value: h.id })),
  };
}
