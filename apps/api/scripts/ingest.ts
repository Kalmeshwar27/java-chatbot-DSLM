import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { pool } from '../src/db/pool';
import { embedText } from '../src/ollama/embeddings';
import { chunkText } from '../src/rag/chunker';

dotenv.config();

const DOCS_DIR = path.resolve(__dirname, '../../../data/raw-docs');

async function ingestFile(filePath: string) {
  const fileName = path.basename(filePath);
  const rawText = fs.readFileSync(filePath, 'utf-8');
  const chunks = chunkText(rawText);

  console.log(`Ingesting ${fileName} — ${chunks.length} chunks`);

  for (const chunk of chunks) {
    const embedding = await embedText(chunk.text);
    const vectorLiteral = `[${embedding.join(',')}]`;

    await pool.query(
      `INSERT INTO documents (source, chunk_text, embedding, metadata)
       VALUES ($1, $2, $3, $4)`,
      [
        fileName,
        chunk.text,
        vectorLiteral,
        JSON.stringify({ chunkIndex: chunk.index }),
      ]
    );

    console.log(`  chunk ${chunk.index} inserted (${chunk.text.length} chars)`);
  }
}

async function main() {
  const files = fs.readdirSync(DOCS_DIR).filter(f => f.endsWith('.md') || f.endsWith('.txt'));

  if (files.length === 0) {
    console.log(`No .md or .txt files found in ${DOCS_DIR}`);
    return;
  }

  for (const file of files) {
    await ingestFile(path.join(DOCS_DIR, file));
  }

  console.log('Ingestion complete.');
  await pool.end();
}

main().catch(err => {
  console.error('Ingestion failed:', err);
  process.exit(1);
});