import Fastify from 'fastify';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
import { pool } from './db/pool';
import { answerQuestion } from './rag/answer';

dotenv.config();

const app = Fastify();
app.register(cors);

app.get('/health', async () => {
  return { status: 'ok' };
});

const PORT = Number(process.env.PORT) || 4000;

app.listen({ port: PORT }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Server running at ${address}`);
});

app.get('/db-check', async () => {
  const result = await pool.query('SELECT NOW()');
  return { dbTime: result.rows[0].now };
});

app.post('/api/chat', async (request, reply) => {
  const body = request.body as { question?: string };

  if (!body.question) {
    reply.code(400);
    return { error: 'Missing "question" in request body' };
  }

  const result = await answerQuestion(body.question);
  return result;
});