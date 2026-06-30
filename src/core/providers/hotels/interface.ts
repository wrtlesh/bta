import { HotelOption } from '@/core/state/types';

export interface HotelSearchParams {
  destination: string;
  checkInDate: string;
  checkOutDate: string;
  remainingBudget: number;
  venueName?: string;
}

export interface HotelProvider {
  searchHotels(params: HotelSearchParams): Promise<HotelOption[]>;
}
