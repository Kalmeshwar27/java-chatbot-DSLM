import { retrieveRelevantChunks } from './retrieve';
import { askOllama } from '../ollama/chat';
import { getSourceForTopic } from './questionBank';

export async function answerQuestion(question: string, topic?: string) {
  const sourceFilter = getSourceForTopic(topic);
  const chunks = await retrieveRelevantChunks(question, 4, sourceFilter);

  const context = chunks
    .map((c, i) => `[${i + 1}] (source: ${c.source})\n${c.chunkText}`)
    .join('\n\n');

  const prompt = `You are a helpful Java interview assistant. Answer the question clearly and concisely using ONLY the context below. If the context doesn't contain the answer, say you don't have enough information.

Context:
${context}

Question: ${question}

Answer:`;

  const answer = await askOllama(prompt);

  const uniqueSources = new Map<string, number>();
  for (const chunk of chunks) {
    const existing = uniqueSources.get(chunk.source);
    if (existing === undefined || chunk.distance < existing) {
      uniqueSources.set(chunk.source, chunk.distance);
    }
  }

  return {
    answer,
    sources: Array.from(uniqueSources.entries()).map(([source, distance]) => ({
      source,
      distance,
    })),
  };
}