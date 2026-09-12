interface Chunk {
  text: string;
  index: number;
}

const CHUNK_SIZE = 800;     // characters per chunk (rough, not token-exact)
const CHUNK_OVERLAP = 120;  // overlap between consecutive chunks

export function chunkText(rawText: string): Chunk[] {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  const chunks: Chunk[] = [];

  let start = 0;
  let index = 0;

  while (start < cleaned.length) {
    const end = Math.min(start + CHUNK_SIZE, cleaned.length);
    const text = cleaned.slice(start, end).trim();

    if (text.length > 0) {
      chunks.push({ text, index });
      index++;
    }

    if (end === cleaned.length) break;
    start = end - CHUNK_OVERLAP;
  }

  return chunks;
}