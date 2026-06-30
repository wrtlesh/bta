import { FlightOption } from '@/core/state/types';
import { FlightProvider, FlightSearchParams } from './interface';
import { getFlightPool } from './data';

export class MockFlightProvider implements FlightProvider {
  async searchFlights(params: FlightSearchParams): Promise<FlightOption[]> {
    const pool = getFlightPool();

    const outbound = pool
      .filter(f => f.direction === 'outbound')
      .filter(f => f.origin.toLowerCase().includes(params.origin.toLowerCase()) ||
                   params.origin.toLowerCase().includes(f.origin.toLowerCase()))
      .filter(f => f.destination.toLowerCase().includes(params.destination.toLowerCase()) ||
                   params.destination.toLowerCase().includes(f.destination.toLowerCase()))
      .map(f => this.scoreAndReason(f, params))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(({ flight }) => flight);

    const returnFlights = pool
      .filter(f => f.direction === 'return')
      .filter(f => f.origin.toLowerCase().includes(params.destination.toLowerCase()) ||
                   params.destination.toLowerCase().includes(f.origin.toLowerCase()))
      .map(f => this.scoreAndReason(f, params))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(({ flight }) => flight);

    return [...outbound, ...returnFlights];
  }

  private scoreAndReason(
    flight: Omit<FlightOption, 'reason'>,
    params: FlightSearchParams
  ): { flight: FlightOption; score: number } {
    let score = 0;
    const reasons: string[] = [];
    const halfBudget = params.budget / 2;

    // Budget fit scoring (most important)
    if (flight.price <= halfBudget * 0.4) {
      score += 40;
      reasons.push(`Best budget fit — only €${flight.price}`);
    } else if (flight.price <= halfBudget * 0.7) {
      score += 30;
      reasons.push(`Good budget fit (${Math.round((flight.price / halfBudget) * 100)}% of flight budget)`);
    } else if (flight.price <= halfBudget) {
      score += 15;
      reasons.push('Within flight budget');
    } else {
      score -= 10;
      reasons.push('Premium option — over typical budget');
    }

    // Duration/stops scoring
    if (flight.stops === 0) {
      score += 20;
      reasons.push('Direct — fastest route');
    } else {
      score += 5;
      // Don't add a separate reason for stops; budget advantage matters more
    }

    // Time-of-day fit
    const hour = new Date(flight.departureTime).getUTCHours();
    if (flight.direction === 'outbound') {
      if (hour >= 6 && hour <= 9) {
        score += 15;
        reasons.push('Morning departure — full working day on arrival');
      } else if (hour >= 12 && hour <= 15) {
        score += 5;
      }
    } else {
      if (hour >= 16 && hour <= 19) {
        score += 15;
        reasons.push('Evening departure — full last working day');
      } else if (hour >= 20) {
        score += 8;
        reasons.push('Late return — maximizes time at destination');
      }
    }

    // Pick top 2 most relevant reasons
    const topReasons = reasons.slice(0, 2).join('; ');

    return {
      flight: { ...flight, reason: topReasons },
      score,
    };
  }
}
