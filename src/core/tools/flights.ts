import { FlightOption } from '@/core/state/types';
import { FlightSearchParams } from '@/core/providers/flights/interface';
import { MockFlightProvider } from '@/core/providers/flights/mock';

const provider = new MockFlightProvider();

export async function searchFlights(params: FlightSearchParams): Promise<FlightOption[]> {
  return provider.searchFlights(params);
}
