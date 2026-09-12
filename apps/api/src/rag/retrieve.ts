import { pool } from '../db/pool';
import { embedText } from '../ollama/embeddings';

export interface RetrievedChunk {
  chunkText: string;
  source: string;
  distance: number;
}

export async function retrieveRelevantChunks(
  question: string,
  topK: number = 4
): Promise<RetrievedChunk[]> {
  const questionEmbedding = await embedText(question);
  const vectorLiteral = `[${questionEmbedding.join(',')}]`;

  const result = await pool.query(
    `SELECT chunk_text, source, embedding <-> $1 AS distance
     FROM documents
     ORDER BY embedding <-> $1
     LIMIT $2`,
    [vectorLiteral, topK]
  );

  return result.rows.map(row => ({
    chunkText: row.chunk_text,
    source: row.source,
    distance: row.distance,
  }));
}