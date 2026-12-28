function stripThinkTags(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

export async function askOllama(prompt: string): Promise<string> {
  const baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
  const model = process.env.OLLAMA_CHAT_MODEL || 'qwen3:1.7b';

  const response = await fetch(`${baseUrl}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt,
      stream: false,
      think: false,
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama chat request failed: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return stripThinkTags((data.response as string) ?? '');
}