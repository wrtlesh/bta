import { FlightOption } from '@/core/state/types';

export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  budget: number;
}

export interface FlightProvider {
  searchFlights(params: FlightSearchParams): Promise<FlightOption[]>;
}
