// Test if the Responses API with web_search works on the gateway
const resp = await fetch('https://genai-sbox.rbi.tech/responses', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer sk-lcj6RIWkQc9WxDxKR8OkTA',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'gpt-4o',
    input: 'Find real flights from Vienna to Berlin on July 15 2026 with airlines and prices',
    tools: [{ type: 'web_search_preview' }],
  }),
});

const data = await resp.text();
console.log('Status:', resp.status);
console.log('Response:', data);
