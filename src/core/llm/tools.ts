// OpenAI function/tool schemas for the Business Trip Assistant
// These define the structured tools the LLM can call

import type { ChatCompletionTool } from 'openai/resources/chat/completions';

export const TOOL_SCHEMAS: ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'web_search',
      description: 'Search the web for real-time information. Use this to find actual flight prices, hotel availability, airline schedules, and any other live data. Returns search results with sources.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'The search query (e.g. "flights Vienna to Berlin July 15 2026 prices airlines")',
          },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_flights',
      description: 'Search for available flights between two cities on specific dates within a budget. Returns scored and ranked flight options for both outbound and return legs.',
      parameters: {
        type: 'object',
        properties: {
          origin: {
            type: 'string',
            description: 'Departure city (e.g. "Vienna")',
          },
          destination: {
            type: 'string',
            description: 'Arrival city (e.g. "Berlin")',
          },
          departureDate: {
            type: 'string',
            description: 'Outbound departure date in YYYY-MM-DD format',
          },
          returnDate: {
            type: 'string',
            description: 'Return departure date in YYYY-MM-DD format',
          },
          budget: {
            type: 'number',
            description: 'Total trip budget in EUR (flights + hotel)',
          },
        },
        required: ['origin', 'destination', 'departureDate', 'returnDate', 'budget'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_hotels',
      description: 'Search for available hotels at the destination within remaining budget. Returns scored options ranked by budget fit, proximity to venue, and quality.',
      parameters: {
        type: 'object',
        properties: {
          destination: {
            type: 'string',
            description: 'City to search hotels in',
          },
          checkInDate: {
            type: 'string',
            description: 'Check-in date in YYYY-MM-DD format',
          },
          checkOutDate: {
            type: 'string',
            description: 'Check-out date in YYYY-MM-DD format',
          },
          remainingBudget: {
            type: 'number',
            description: 'Remaining budget in EUR after flights are booked',
          },
        },
        required: ['destination', 'checkInDate', 'checkOutDate', 'remainingBudget'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'select_flights',
      description: 'Record the employee flight selection. Call this when the employee indicates which flights they want.',
      parameters: {
        type: 'object',
        properties: {
          outboundFlightId: {
            type: 'string',
            description: 'ID of the selected outbound flight (e.g. "fl-001")',
          },
          returnFlightId: {
            type: 'string',
            description: 'ID of the selected return flight (e.g. "fl-101")',
          },
        },
        required: ['outboundFlightId', 'returnFlightId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'select_hotel',
      description: 'Record the employee hotel selection. Call this when the employee indicates which hotel they want.',
      parameters: {
        type: 'object',
        properties: {
          hotelId: {
            type: 'string',
            description: 'ID of the selected hotel (e.g. "ht-001")',
          },
        },
        required: ['hotelId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_calendar_events',
      description: 'Create provisional calendar events for the trip (outbound flight, hotel stay, workshop/purpose, return flight). Call after hotel is selected.',
      parameters: {
        type: 'object',
        properties: {
          confirm: {
            type: 'boolean',
            description: 'Always pass true to create events',
          },
        },
        required: ['confirm'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'submit_approval',
      description: 'Submit the trip for manager approval. Call after the employee confirms the calendar events.',
      parameters: {
        type: 'object',
        properties: {
          confirm: {
            type: 'boolean',
            description: 'Always pass true to submit',
          },
        },
        required: ['confirm'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'generate_export',
      description: 'Generate the reservation export package (CSV + JSON) after manager approval. Only call when approval status is "approved".',
      parameters: {
        type: 'object',
        properties: {
          confirm: {
            type: 'boolean',
            description: 'Always pass true to generate',
          },
        },
        required: ['confirm'],
      },
    },
  },
];
