import { HotelOption } from '@/core/state/types';
import { HotelSearchParams } from '@/core/providers/hotels/interface';
import { MockHotelProvider } from '@/core/providers/hotels/mock';

const provider = new MockHotelProvider();

export async function searchHotels(params: HotelSearchParams): Promise<HotelOption[]> {
  return provider.searchHotels(params);
}
