// Deterministic mock LLM orchestrator
// Drives the golden-path flow based on conversation stage without needing an API key

import { CardModel } from '@/core/cards';
import {
  buildFlightOptionsCard,
  buildHotelOptionsCard,
  buildCalendarEventsCard,
  buildApprovalResultCard,
  buildExportReadyCard,
} from '@/core/cards';
import { searchFlights } from '@/core/tools/flights';
import { searchHotels } from '@/core/tools/hotels';
import { createCalendarEvents } from '@/core/tools/calendar';
import { submitApproval } from '@/core/tools/approval';
import { generateExport } from '@/core/tools/export';
import {
  getSession,
  updateSession,
  advanceStage,
  clearSession,
  SessionState,
  FlightOption,
  TripRequest,
} from '@/core/state';

export interface OrchestratorResponse {
  message: string;
  card?: CardModel;
  stage: string;
}

export async function handleMessage(
  sessionId: string,
  userMessage: string
): Promise<OrchestratorResponse> {
  const session = getSession(sessionId);

  switch (session.stage) {
    case 'greeting':
      return handleGreeting(sessionId, userMessage);
    case 'trip_parsing':
      return handleTripParsing(sessionId, userMessage, session);
    case 'flight_selection':
      return handleFlightSelection(sessionId, userMessage, session);
    case 'hotel_selection':
      return handleHotelSelection(sessionId, userMessage, session);
    case 'calendar_creation':
      return handleCalendarConfirmation(sessionId, userMessage, session);
    case 'approval_pending':
      return handleApprovalPending(sessionId, session);
    case 'approval_decided':
      return handleApprovalResult(sessionId, session);
    case 'export_generated':
      return handlePostExport(sessionId);
    default:
      return { message: "I'm not sure what to do next. Can you tell me about your trip?", stage: session.stage };
  }
}

async function handleGreeting(sessionId: string, userMessage: string): Promise<OrchestratorResponse> {
  updateSession(sessionId, { employeeName: userMessage.trim() });
  advanceStage(sessionId, 'trip_parsing');
  return {
    message: `Hello ${userMessage.trim()}! 👋 I'm your Business Trip Assistant. Tell me about your upcoming trip — where are you going, when, and what's your budget?`,
    stage: 'trip_parsing',
  };
}

async function handleTripParsing(
  sessionId: string,
  userMessage: string,
  session: SessionState
): Promise<OrchestratorResponse> {
  // Try to extract trip details from the message
  const existing = session.tripRequest;
  const parsed = parseTripRequest(userMessage, existing, session.employeeName || 'Employee');

  if (!parsed.destination) {
    updateSession(sessionId, { tripRequest: parsed });
    return { message: 'Where are you traveling to?', stage: 'trip_parsing' };
  }
  if (!parsed.departureDate || !parsed.returnDate) {
    updateSession(sessionId, { tripRequest: parsed });
    return { message: 'What are your travel dates? (departure and return)', stage: 'trip_parsing' };
  }
  if (!parsed.budget) {
    updateSession(sessionId, { tripRequest: parsed });
    return { message: 'What is your total trip budget (in EUR)?', stage: 'trip_parsing' };
  }
  if (!parsed.departureCity) {
    updateSession(sessionId, { tripRequest: parsed });
    return { message: 'Where will you be departing from?', stage: 'trip_parsing' };
  }

  // All fields gathered — search flights
  updateSession(sessionId, { tripRequest: parsed });
  advanceStage(sessionId, 'flight_search');

  const flights = await searchFlights({
    origin: parsed.departureCity,
    destination: parsed.destination,
    departureDate: parsed.departureDate,
    returnDate: parsed.returnDate,
    budget: parsed.budget,
  });

  if (flights.length === 0) {
    // Edge case: no flights found for route
    advanceStage(sessionId, 'trip_parsing');
    return {
      message: `I couldn't find any flights from ${parsed.departureCity} to ${parsed.destination} on those dates. This might be because the route isn't in our system yet. Would you like to try different dates or a different destination?`,
      stage: 'trip_parsing',
    };
  }

  const outbound = flights.filter(f => f.direction === 'outbound');
  const returnFlights = flights.filter(f => f.direction === 'return');

  if (outbound.length === 0 || returnFlights.length === 0) {
    advanceStage(sessionId, 'trip_parsing');
    return {
      message: `I found flights in one direction but not both. Could you try adjusting your dates? I need both outbound and return options to proceed.`,
      stage: 'trip_parsing',
    };
  }

  updateSession(sessionId, { flightOptions: flights });
  advanceStage(sessionId, 'flight_selection');

  // Check if all flights exceed half the budget (flag but still show)
  const halfBudget = parsed.budget / 2;
  const cheapestOutbound = Math.min(...outbound.map(f => f.price));
  const cheapestReturn = Math.min(...returnFlights.map(f => f.price));
  const allOverBudget = (cheapestOutbound + cheapestReturn) > parsed.budget;

  const card = buildFlightOptionsCard(
    outbound,
    returnFlights,
    `${parsed.departureCity} → ${parsed.destination}, ${parsed.departureDate} to ${parsed.returnDate}`,
    parsed.budget
  );

  let messageText = `Great! I found ${outbound.length} outbound and ${returnFlights.length} return flights for your trip to ${parsed.destination}. Select one from each:`;
  if (allOverBudget) {
    messageText = `⚠️ All flight combinations exceed your €${parsed.budget} budget. The cheapest pair costs €${cheapestOutbound + cheapestReturn}. You can still select flights, or tell me a higher budget to find better options.`;
  }

  return {
    message: messageText,
    card,
    stage: 'flight_selection',
  };
}

async function handleFlightSelection(
  sessionId: string,
  userMessage: string,
  session: SessionState
): Promise<OrchestratorResponse> {
  // Parse flight selection — expect format "outbound:fl-xxx,return:fl-xxx" or just IDs
  const { outboundId, returnId } = parseFlightSelection(userMessage, session.flightOptions);

  const outbound = session.flightOptions.find(f => f.id === outboundId);
  const returnFlight = session.flightOptions.find(f => f.id === returnId);

  if (!outbound || !returnFlight) {
    return { message: 'Please select one outbound flight and one return flight.', stage: 'flight_selection' };
  }

  const selectedFlight = { outbound, return: returnFlight };
  updateSession(sessionId, { selectedFlight });
  advanceStage(sessionId, 'hotel_search');

  const flightCost = outbound.price + returnFlight.price;
  const remainingBudget = (session.tripRequest?.budget || 800) - flightCost;
  const nights = calculateNights(session.tripRequest!.departureDate, session.tripRequest!.returnDate);

  const hotels = await searchHotels({
    destination: session.tripRequest!.destination,
    checkInDate: session.tripRequest!.departureDate,
    checkOutDate: session.tripRequest!.returnDate,
    remainingBudget,
    venueName: session.tripRequest!.venueName,
  });

  if (hotels.length === 0) {
    // Edge case: no hotels found
    advanceStage(sessionId, 'hotel_selection');
    return {
      message: `I couldn't find any hotels in ${session.tripRequest!.destination}. This destination might not be in our database yet. Would you like to go back and try a different destination?`,
      stage: 'hotel_selection',
    };
  }

  updateSession(sessionId, { hotelOptions: hotels });
  advanceStage(sessionId, 'hotel_selection');

  // Check if all hotels exceed remaining budget
  const cheapestHotel = Math.min(...hotels.map(h => h.totalPrice));
  const allHotelsOverBudget = cheapestHotel > remainingBudget;

  const card = buildHotelOptionsCard(
    hotels,
    session.tripRequest!.destination,
    nights,
    remainingBudget
  );

  let hotelMessage = `Flights confirmed! (${outbound.airline} ${outbound.flightNumber} + ${returnFlight.airline} ${returnFlight.flightNumber}, €${flightCost}).\n\n📊 Budget: €${flightCost} spent on flights, €${remainingBudget} remaining for hotel.\n\nHere are your hotel options:`;
  if (allHotelsOverBudget) {
    hotelMessage = `Flights confirmed (€${flightCost}). ⚠️ All available hotels exceed your remaining budget of €${remainingBudget} (cheapest is €${cheapestHotel}). You can still select one — the budget overage will be noted in the approval request for your manager.`;
  }

  return {
    message: hotelMessage,
    card,
    stage: 'hotel_selection',
  };
}

async function handleHotelSelection(
  sessionId: string,
  userMessage: string,
  session: SessionState
): Promise<OrchestratorResponse> {
  const hotelId = userMessage.trim();
  const hotel = session.hotelOptions.find(h => h.id === hotelId);

  if (!hotel) {
    return { message: 'Please select a hotel from the options above.', stage: 'hotel_selection' };
  }

  updateSession(sessionId, { selectedHotel: hotel });
  advanceStage(sessionId, 'calendar_creation');

  const flightCost = session.selectedFlight!.outbound.price + session.selectedFlight!.return.price;
  const totalCost = flightCost + hotel.totalPrice;
  const budget = session.tripRequest!.budget;
  const budgetStatus = totalCost <= budget
    ? `✅ Within budget (€${totalCost} / €${budget})`
    : `⚠️ Over budget by €${totalCost - budget} (€${totalCost} / €${budget})`;

  const events = await createCalendarEvents({
    tripId: session.tripRequest!.id,
    outboundFlight: {
      departureTime: session.selectedFlight!.outbound.departureTime,
      arrivalTime: session.selectedFlight!.outbound.arrivalTime,
      origin: session.selectedFlight!.outbound.origin,
      destination: session.selectedFlight!.outbound.destination,
      flightNumber: session.selectedFlight!.outbound.flightNumber,
    },
    returnFlight: {
      departureTime: session.selectedFlight!.return.departureTime,
      arrivalTime: session.selectedFlight!.return.arrivalTime,
      origin: session.selectedFlight!.return.origin,
      destination: session.selectedFlight!.return.destination,
      flightNumber: session.selectedFlight!.return.flightNumber,
    },
    hotel: {
      name: hotel.name,
      checkIn: session.tripRequest!.departureDate,
      checkOut: session.tripRequest!.returnDate,
    },
    purpose: session.tripRequest!.purpose || 'Business trip',
    destination: session.tripRequest!.destination,
  });

  updateSession(sessionId, { calendarEvents: events });
  const card = buildCalendarEventsCard(events);

  return {
    message: `Hotel confirmed: ${hotel.name} (€${hotel.pricePerNight}/night × ${calculateNights(session.tripRequest!.departureDate, session.tripRequest!.returnDate)} nights = €${hotel.totalPrice}).\n\n📊 ${budgetStatus}\n\nHere's your trip calendar — confirm to submit for approval:`,
    card,
    stage: 'calendar_creation',
  };
}

async function handleCalendarConfirmation(
  sessionId: string,
  _userMessage: string,
  session: SessionState
): Promise<OrchestratorResponse> {
  // Submit for approval
  const approval = await submitApproval(sessionId);

  return {
    message: '📨 Trip submitted for manager approval. You\'ll be notified once a decision is made.',
    card: undefined,
    stage: 'approval_pending',
  };
}

async function handleApprovalPending(
  sessionId: string,
  session: SessionState
): Promise<OrchestratorResponse> {
  // Check if approval has been decided
  if (session.approvalRequest?.status !== 'pending') {
    // Manager has decided — advance to approval_decided and handle
    return handleApprovalResult(sessionId, session);
  }
  // Still pending
  return { message: 'Still waiting for manager approval...', stage: 'approval_pending' };
}

async function handleApprovalResult(
  sessionId: string,
  session: SessionState
): Promise<OrchestratorResponse> {
  const approval = session.approvalRequest;

  if (!approval) {
    return { message: 'Waiting for approval...', stage: 'approval_pending' };
  }

  if (approval.status === 'rejected') {
    const card = buildApprovalResultCard('rejected', approval.rejectionReason);
    // Reset for re-planning
    advanceStage(sessionId, 'trip_parsing');
    updateSession(sessionId, {
      tripRequest: null,
      flightOptions: [],
      selectedFlight: null,
      hotelOptions: [],
      selectedHotel: null,
      calendarEvents: [],
      approvalRequest: null,
    });
    return {
      message: card.body.message,
      card,
      stage: 'trip_parsing',
    };
  }

  // Approved — generate export
  const exportData = await generateExport(sessionId);
  const card = buildExportReadyCard(exportData, session.tripRequest!.id);

  return {
    message: '🎉 Your trip has been approved! Here is your reservation package:',
    card,
    stage: 'export_generated',
  };
}

async function handlePostExport(sessionId: string): Promise<OrchestratorResponse> {
  clearSession(sessionId);
  return {
    message: 'Your trip is all set! If you need to plan another trip, just tell me about it.',
    stage: 'greeting',
  };
}

// --- Helpers ---

function parseTripRequest(
  message: string,
  existing: TripRequest | null,
  employeeName: string
): TripRequest {
  const msg = message.toLowerCase();
  const result: TripRequest = existing ? { ...existing } : {
    id: `trip-${Date.now()}`,
    employeeName,
    departureCity: '',
    destination: '',
    departureDate: '',
    returnDate: '',
    budget: 0,
    currency: 'EUR',
    purpose: '',
  };

  // Extract destination (city names)
  const cities = ['berlin', 'munich', 'paris', 'london', 'amsterdam', 'prague', 'vienna', 'zurich', 'rome', 'barcelona'];
  for (const city of cities) {
    if (msg.includes(city) && !result.destination) {
      result.destination = city.charAt(0).toUpperCase() + city.slice(1);
    }
  }

  // If message looks like just a city name (answer to "where")
  if (!result.destination && msg.length < 30) {
    const trimmed = message.trim();
    if (trimmed.length > 1 && trimmed.length < 30 && !trimmed.includes(' ') || cities.some(c => msg.includes(c))) {
      result.destination = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    }
  }

  // Extract dates (March 3, March 5 pattern)
  const datePattern = /(?:from\s+)?(\w+\s+\d{1,2})(?:\s+to\s+|\s*[-–]\s*)(\w+\s+\d{1,2})/i;
  const dateMatch = message.match(datePattern);
  if (dateMatch) {
    result.departureDate = parseNaturalDate(dateMatch[1]);
    result.returnDate = parseNaturalDate(dateMatch[2]);
  }

  // Extract specific dates if answering a date question
  if (!result.departureDate && /\d{4}-\d{2}-\d{2}/.test(message)) {
    const isoMatches = message.match(/\d{4}-\d{2}-\d{2}/g);
    if (isoMatches && isoMatches.length >= 2) {
      result.departureDate = isoMatches[0];
      result.returnDate = isoMatches[1];
    } else if (isoMatches && isoMatches.length === 1) {
      result.departureDate = isoMatches[0];
    }
  }

  // Extract budget
  const budgetPattern = /(\d+)\s*(?:euros?|€|eur)/i;
  const budgetMatch = message.match(budgetPattern);
  if (budgetMatch) {
    result.budget = parseInt(budgetMatch[1]);
  }

  // If message is just a number (answering budget question)
  if (!result.budget && /^\s*\d+\s*$/.test(message)) {
    result.budget = parseInt(message.trim());
  }

  // Extract departure city
  const fromPattern = /(?:from|departing from|leaving from|flying from)\s+(\w+)/i;
  const fromMatch = message.match(fromPattern);
  if (fromMatch) {
    result.departureCity = fromMatch[1].charAt(0).toUpperCase() + fromMatch[1].slice(1);
  }

  // If we're asking for departure city and message is short
  if (!result.departureCity && result.destination && result.departureDate && result.budget) {
    const trimmed = message.trim();
    if (trimmed.length < 30) {
      result.departureCity = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    }
  }

  // Extract purpose
  const purposePattern = /(?:workshop|conference|meeting|seminar|training|summit)/i;
  const purposeMatch = message.match(purposePattern);
  if (purposeMatch) {
    result.purpose = purposeMatch[0].charAt(0).toUpperCase() + purposeMatch[0].slice(1);
  }

  return result;
}

function parseFlightSelection(
  message: string,
  options: FlightOption[]
): { outboundId: string; returnId: string } {
  // Try to find flight IDs in the message
  const ids = message.match(/fl-\d+/g) || [];

  if (ids.length >= 2) {
    return { outboundId: ids[0]!, returnId: ids[1]! };
  }

  // If only one ID, try to auto-select cheapest of the other direction
  if (ids.length === 1) {
    const selected = options.find(f => f.id === ids[0]);
    if (selected?.direction === 'outbound') {
      const cheapestReturn = options.filter(f => f.direction === 'return').sort((a, b) => a.price - b.price)[0];
      return { outboundId: ids[0], returnId: cheapestReturn?.id || '' };
    } else {
      const cheapestOutbound = options.filter(f => f.direction === 'outbound').sort((a, b) => a.price - b.price)[0];
      return { outboundId: cheapestOutbound?.id || '', returnId: ids[0] };
    }
  }

  return { outboundId: '', returnId: '' };
}

function parseNaturalDate(text: string): string {
  const months: Record<string, string> = {
    january: '01', february: '02', march: '03', april: '04',
    may: '05', june: '06', july: '07', august: '08',
    september: '09', october: '10', november: '11', december: '12',
  };
  const match = text.trim().match(/(\w+)\s+(\d{1,2})/);
  if (match) {
    const month = months[match[1].toLowerCase()];
    const day = match[2].padStart(2, '0');
    if (month) return `2026-${month}-${day}`;
  }
  return '';
}

function calculateNights(checkIn: string, checkOut: string): number {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  return Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
}
