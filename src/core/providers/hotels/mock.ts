import { HotelOption } from '@/core/state/types';
import { HotelProvider, HotelSearchParams } from './interface';
import { getHotelPool } from './data';

export class MockHotelProvider implements HotelProvider {
  async searchHotels(params: HotelSearchParams): Promise<HotelOption[]> {
    const pool = getHotelPool();
    const nights = this.calculateNights(params.checkInDate, params.checkOutDate);

    return pool
      .map(h => this.scoreAndReason(h, params, nights))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(({ hotel }) => hotel);
  }

  private scoreAndReason(
    hotel: Omit<HotelOption, 'reason' | 'totalPrice'>,
    params: HotelSearchParams,
    nights: number
  ): { hotel: HotelOption; score: number } {
    const totalPrice = hotel.pricePerNight * nights;
    let score = 0;
    const reasons: string[] = [];

    // Budget fit (most important factor)
    if (totalPrice <= params.remainingBudget * 0.5) {
      score += 40;
      reasons.push(`Great price fit — uses ${Math.round((totalPrice / params.remainingBudget) * 100)}% of remaining budget`);
    } else if (totalPrice <= params.remainingBudget * 0.8) {
      score += 30;
      reasons.push(`Good value — €${hotel.pricePerNight}/night within budget`);
    } else if (totalPrice <= params.remainingBudget) {
      score += 15;
      reasons.push('Within remaining budget');
    } else {
      score -= 20;
      reasons.push(`Over budget by €${totalPrice - params.remainingBudget}`);
    }

    // Proximity to venue
    if (hotel.distanceToVenue <= 0.5) {
      score += 30;
      reasons.push(`Walking distance to venue (${hotel.distanceToVenue} km)`);
    } else if (hotel.distanceToVenue <= 1.5) {
      score += 20;
      reasons.push(`Close to venue (${hotel.distanceToVenue} km)`);
    } else {
      score += 5;
    }

    // Star rating quality bonus
    if (hotel.starRating >= 4) {
      score += 10;
      if (reasons.length < 2) {
        reasons.push(`${hotel.starRating}★ quality`);
      }
    }

    // Value ratio bonus (star rating per price)
    const valueRatio = hotel.starRating / hotel.pricePerNight;
    if (valueRatio > 0.03) {
      score += 10;
      if (reasons.length < 2) {
        reasons.push('Excellent quality-to-price ratio');
      }
    }

    // Pick top 2 reasons
    const topReasons = reasons.slice(0, 2).join('; ');

    return {
      hotel: { ...hotel, totalPrice, reason: topReasons },
      score,
    };
  }

  private calculateNights(checkIn: string, checkOut: string): number {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = end.getTime() - start.getTime();
    return Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }
}
