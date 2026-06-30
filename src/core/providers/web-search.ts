// Web search utility using the LiteLLM Responses API with web_search_preview
// Calls the gateway's /responses endpoint to perform live web searches

interface WebSearchResult {
  text: string;
  annotations: Array<{
    title: string;
    url: string;
    type: string;
  }>;
}

export async function webSearch(query: string): Promise<WebSearchResult> {
  const baseUrl = process.env.OPENAI_BASE_URL;
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || 'gpt-4o';

  if (!baseUrl || !apiKey) {
    throw new Error('OPENAI_BASE_URL and OPENAI_API_KEY are required for web search');
  }

  // Build the Responses API URL — strip trailing slash
  const responsesUrl = `${baseUrl.replace(/\/+$/, '')}/responses`;

  const response = await fetch(responsesUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      input: query,
      tools: [{ type: 'web_search_preview' }],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Web search failed (${response.status}): ${error}`);
  }

  const data = await response.json();

  // Extract the message output from the Responses API format
  const messageOutput = data.output?.find(
    (o: { type: string }) => o.type === 'message'
  );

  if (!messageOutput?.content?.[0]) {
    return { text: 'No results found.', annotations: [] };
  }

  const content = messageOutput.content[0];
  return {
    text: content.text || '',
    annotations: (content.annotations || []).map(
      (a: { title?: string; url?: string; type?: string }) => ({
        title: a.title || '',
        url: a.url || '',
        type: a.type || '',
      })
    ),
  };
}
