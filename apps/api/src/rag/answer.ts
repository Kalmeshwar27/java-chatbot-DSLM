import { retrieveRelevantChunks } from './retrieve';
import { askOllama } from '../ollama/chat';

export async function answerQuestion(question: string) {
  const chunks = await retrieveRelevantChunks(question, 4);

  const context = chunks
    .map((c, i) => `[${i + 1}] (source: ${c.source})\n${c.chunkText}`)
    .join('\n\n');

  const prompt = `You are a helpful Java interview assistant. Answer the question using ONLY the context below. If the context doesn't contain the answer, say you don't have enough information.

Context:
${context}

Question: ${question}

Answer:`;

  const answer = await askOllama(prompt);

  return {
    answer,
    sources: chunks.map(c => ({ source: c.source, distance: c.distance })),
  };
}