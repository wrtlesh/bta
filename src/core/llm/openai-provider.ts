// OpenAI function-calling LLM provider
// Uses structured tool/function calling to drive the conversation flow

import OpenAI from 'openai';
import type { ChatCompletionMessageParam, ChatCompletionToolMessageParam } from 'openai/resources/chat/completions';
import { LLMProvider, LLMResponse } from './provider';
import { SYSTEM_PROMPT } from './prompts';
import { TOOL_SCHEMAS } from './tools';
import { CardModel } from '@/core/cards/types';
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
import { webSearch } from '@/core/providers/web-search';
import { generateExport } from '@/core/tools/export';
import {
  getSession,
  updateSession,
  advanceStage,
} from '@/core/state';

// In-memory conversation history per session (keeps recent context for the LLM)
const conversationHistory = new Map<string, ChatCompletionMessageParam[]>();

const MAX_HISTORY = 30; // Keep last N messages to stay within context limits

function getHistory(sessionId: string): ChatCompletionMessageParam[] {
  if (!conversationHistory.has(sessionId)) {
    conversationHistory.set(sessionId, []);
  }
  return conversationHistory.get(sessionId)!;
}

function addToHistory(sessionId: string, message: ChatCompletionMessageParam) {
  const history = getHistory(sessionId);
  history.push(message);
  // Trim old messages but never break a tool_calls/tool sequence
  if (history.length > MAX_HISTORY) {
    let sliceFrom = history.length - MAX_HISTORY;
    // Advance past any orphaned tool messages at the cut point
    while (sliceFrom < history.length && history[sliceFrom].role === 'tool') {
      sliceFrom++;
    }
    conversationHistory.set(sessionId, history.slice(sliceFrom));
  }
}

export class OpenAIProvider implements LLMProvider {
  private client: OpenAI;
  private model: string;

  constructor() {
    const config: ConstructorParameters<typeof OpenAI>[0] = {
      apiKey: process.env.OPENAI_API_KEY,
    };
    if (process.env.OPENAI_BASE_URL) {
      config.baseURL = process.env.OPENAI_BASE_URL;
    }
    this.client = new OpenAI(config);
    this.model = process.env.OPENAI_MODEL || 'gpt-4o';
  }

  async handleMessage(sessionId: string, userMessage: string): Promise<LLMResponse> {
    const session = getSession(sessionId);

    // Handle approval polling check
    if (userMessage === '__check_approval__') {
      if (session.approvalRequest?.status !== 'pending') {
        return this.handleApprovalDecided(sessionId);
      }
      return { message: 'Still waiting for manager approval...', stage: 'approval_pending' };
    }

    // Build context about current state for the LLM
    const stateContext = this.buildStateContext(sessionId);

    // Add user message to history
    addToHistory(sessionId, { role: 'user', content: userMessage });

    const messages: ChatCompletionMessageParam[] = [
      { role: 'system', content: SYSTEM_PROMPT + '\n\n## Current State\n' + stateContext },
      ...getHistory(sessionId),
    ];

    // Call OpenAI with tool definitions
    let response = await this.client.chat.completions.create({
      model: this.model,
      messages,
      tools: TOOL_SCHEMAS,
      tool_choice: 'auto',
    });

    let assistantMessage = response.choices[0].message;
    let card: CardModel | undefined;
    let iterations = 0;
    const maxIterations = 5; // Safety limit for tool call loops

    // Process tool calls in a loop (LLM may call multiple tools sequentially)
    while (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0 && iterations < maxIterations) {
      iterations++;

      // Add assistant message with tool calls to history
      addToHistory(sessionId, assistantMessage as ChatCompletionMessageParam);

      // Execute each tool call
      const toolMessages: ChatCompletionToolMessageParam[] = [];
      for (const toolCall of assistantMessage.tool_calls) {
        if (toolCall.type !== 'function') continue;

        const { result, resultCard } = await this.executeTool(
          sessionId,
          toolCall.function.name,
          JSON.parse(toolCall.function.arguments)
        );
        if (resultCard) card = resultCard;

        toolMessages.push({
          role: 'tool',
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });
      }

      // Add tool results to history
      for (const tm of toolMessages) {
        addToHistory(sessionId, tm);
      }

      // Get next response from LLM
      response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT + '\n\n## Current State\n' + stateContext },
          ...getHistory(sessionId),
        ],
        tools: TOOL_SCHEMAS,
        tool_choice: 'auto',
      });

      assistantMessage = response.choices[0].message;
    }

    // Final text response
    const text = assistantMessage.content || "I'm processing your request...";
    addToHistory(sessionId, { role: 'assistant', content: text });

    const currentSession = getSession(sessionId);
    return {
      message: text,
      card,
      stage: currentSession.stage,
    };
  }

  private buildStateContext(sessionId: string): string {
    const session = getSession(sessionId);
    const lines: string[] = [
      `Stage: ${session.stage}`,
      `Employee: ${session.employeeName || '(not yet provided)'}`,
    ];

    if (session.tripRequest) {
      const t = session.tripRequest;
      lines.push(`Trip: ${t.departureCity || '?'} → ${t.destination || '?'}, ${t.departureDate || '?'} to ${t.returnDate || '?'}, budget €${t.budget || '?'}`);
    }

    if (session.flightOptions.length > 0) {
      lines.push(`Available flights: ${session.flightOptions.length} options (${session.flightOptions.map(f => f.id).join(', ')})`);
    }

    if (session.selectedFlight) {
      lines.push(`Selected flights: outbound ${session.selectedFlight.outbound.id} (€${session.selectedFlight.outbound.price}), return ${session.selectedFlight.return.id} (€${session.selectedFlight.return.price})`);
    }

    if (session.hotelOptions.length > 0) {
      lines.push(`Available hotels: ${session.hotelOptions.length} options (${session.hotelOptions.map(h => h.id).join(', ')})`);
    }

    if (session.selectedHotel) {
      lines.push(`Selected hotel: ${session.selectedHotel.id} (${session.selectedHotel.name}, €${session.selectedHotel.totalPrice})`);
    }

    if (session.approvalRequest) {
      lines.push(`Approval: ${session.approvalRequest.status}`);
    }

    return lines.join('\n');
  }

  private async executeTool(
    sessionId: string,
    toolName: string,
    args: Record<string, unknown>
  ): Promise<{ result: unknown; resultCard?: CardModel }> {
    const session = getSession(sessionId);

    switch (toolName) {
      case 'web_search': {
        const query = args.query as string;
        try {
          const searchResult = await webSearch(query);
          return {
            result: {
              success: true,
              text: searchResult.text,
              sources: searchResult.annotations.map(a => ({ title: a.title, url: a.url })),
            },
          };
        } catch (error) {
          return {
            result: {
              success: false,
              error: `Web search failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          };
        }
      }

      case 'search_flights': {
        const origin = (args.origin as string) || session.tripRequest?.departureCity || 'Vienna';
        const destination = (args.destination as string) || session.tripRequest?.destination || '';
        const departureDate = (args.departureDate as string) || session.tripRequest?.departureDate || '';
        const returnDate = (args.returnDate as string) || session.tripRequest?.returnDate || '';
        const budget = (args.budget as number) || session.tripRequest?.budget || 1500;

        // Save trip request if not already set
        if (!session.tripRequest?.destination) {
          updateSession(sessionId, {
            tripRequest: {
              id: `trip-${Date.now()}`,
              employeeName: session.employeeName || 'Employee',
              departureCity: origin,
              destination,
              departureDate,
              returnDate,
              budget,
              currency: 'EUR',
              purpose: '',
            },
          });
          advanceStage(sessionId, 'flight_search');
        }

        const flights = await searchFlights({ origin, destination, departureDate, returnDate, budget });
        updateSession(sessionId, { flightOptions: flights });
        advanceStage(sessionId, 'flight_selection');

        const outbound = flights.filter(f => f.direction === 'outbound');
        const returnFlights = flights.filter(f => f.direction === 'return');
        const card = buildFlightOptionsCard(
          outbound,
          returnFlights,
          `${origin} → ${destination}, ${departureDate} to ${returnDate}`,
          budget
        );

        return {
          result: { success: true, flightCount: flights.length, outbound: outbound.map(f => ({ id: f.id, airline: f.airline, price: f.price, reason: f.reason })), return: returnFlights.map(f => ({ id: f.id, airline: f.airline, price: f.price, reason: f.reason })) },
          resultCard: card,
        };
      }

      case 'select_flights': {
        const outboundId = args.outboundFlightId as string;
        const returnId = args.returnFlightId as string;
        const outbound = session.flightOptions.find(f => f.id === outboundId);
        const returnFlight = session.flightOptions.find(f => f.id === returnId);

        if (!outbound || !returnFlight) {
          return { result: { success: false, error: 'Invalid flight IDs' } };
        }

        updateSession(sessionId, { selectedFlight: { outbound, return: returnFlight } });
        advanceStage(sessionId, 'hotel_search');
        return { result: { success: true, outbound: { id: outbound.id, airline: outbound.airline, price: outbound.price }, return: { id: returnFlight.id, airline: returnFlight.airline, price: returnFlight.price }, totalFlightCost: outbound.price + returnFlight.price } };
      }

      case 'search_hotels': {
        const destination = (args.destination as string) || session.tripRequest?.destination || '';
        const checkInDate = (args.checkInDate as string) || session.tripRequest?.departureDate || '';
        const checkOutDate = (args.checkOutDate as string) || session.tripRequest?.returnDate || '';
        const remainingBudget = (args.remainingBudget as number) || (session.tripRequest?.budget || 1500) - (session.selectedFlight ? session.selectedFlight.outbound.price + session.selectedFlight.return.price : 0);

        const hotels = await searchHotels({ destination, checkInDate, checkOutDate, remainingBudget });
        updateSession(sessionId, { hotelOptions: hotels });
        advanceStage(sessionId, 'hotel_selection');

        const nights = Math.max(1, Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24)));
        const card = buildHotelOptionsCard(hotels, destination, nights, remainingBudget);

        return {
          result: { success: true, hotelCount: hotels.length, options: hotels.map(h => ({ id: h.id, name: h.name, pricePerNight: h.pricePerNight, totalPrice: h.totalPrice, reason: h.reason })) },
          resultCard: card,
        };
      }

      case 'select_hotel': {
        const hotelId = args.hotelId as string;
        const hotel = session.hotelOptions.find(h => h.id === hotelId);

        if (!hotel) {
          return { result: { success: false, error: 'Invalid hotel ID' } };
        }

        updateSession(sessionId, { selectedHotel: hotel });
        advanceStage(sessionId, 'calendar_creation');
        return { result: { success: true, hotel: { id: hotel.id, name: hotel.name, totalPrice: hotel.totalPrice } } };
      }

      case 'create_calendar_events': {
        if (!session.selectedFlight || !session.selectedHotel || !session.tripRequest) {
          return { result: { success: false, error: 'Missing flight/hotel/trip data' } };
        }

        const events = await createCalendarEvents({
          tripId: session.tripRequest.id,
          outboundFlight: {
            departureTime: session.selectedFlight.outbound.departureTime,
            arrivalTime: session.selectedFlight.outbound.arrivalTime,
            origin: session.selectedFlight.outbound.origin,
            destination: session.selectedFlight.outbound.destination,
            flightNumber: session.selectedFlight.outbound.flightNumber,
          },
          returnFlight: {
            departureTime: session.selectedFlight.return.departureTime,
            arrivalTime: session.selectedFlight.return.arrivalTime,
            origin: session.selectedFlight.return.origin,
            destination: session.selectedFlight.return.destination,
            flightNumber: session.selectedFlight.return.flightNumber,
          },
          hotel: {
            name: session.selectedHotel.name,
            checkIn: session.tripRequest.departureDate,
            checkOut: session.tripRequest.returnDate,
          },
          purpose: session.tripRequest.purpose || 'Business trip',
          destination: session.tripRequest.destination,
        });

        updateSession(sessionId, { calendarEvents: events });
        const card = buildCalendarEventsCard(events);

        return {
          result: { success: true, eventCount: events.length, events: events.map(e => ({ title: e.title, type: e.type })) },
          resultCard: card,
        };
      }

      case 'submit_approval': {
        const approval = await submitApproval(sessionId);
        return { result: { success: true, approvalId: approval.id, status: approval.status } };
      }

      case 'generate_export': {
        const updatedSession = getSession(sessionId);
        if (updatedSession.approvalRequest?.status !== 'approved') {
          return { result: { success: false, error: 'Trip not yet approved' } };
        }

        const exportData = await generateExport(sessionId);
        const card = buildExportReadyCard(exportData, updatedSession.tripRequest!.id);
        return {
          result: { success: true, totalCost: exportData.totalCost },
          resultCard: card,
        };
      }

      default:
        return { result: { success: false, error: `Unknown tool: ${toolName}` } };
    }
  }

  private async handleApprovalDecided(sessionId: string): Promise<LLMResponse> {
    const session = getSession(sessionId);
    const approval = session.approvalRequest;

    if (!approval) {
      return { message: 'Waiting for approval...', stage: 'approval_pending' };
    }

    if (approval.status === 'rejected') {
      advanceStage(sessionId, 'approval_decided');
      const card = buildApprovalResultCard('rejected', approval.rejectionReason);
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
      return { message: card.body.message, card, stage: 'trip_parsing' };
    }

    // Approved — generate export
    advanceStage(sessionId, 'approval_decided');
    const exportData = await generateExport(sessionId);
    const card = buildExportReadyCard(exportData, session.tripRequest!.id);
    return {
      message: '🎉 Your trip has been approved! Here is your reservation package:',
      card,
      stage: 'export_generated',
    };
  }
}
