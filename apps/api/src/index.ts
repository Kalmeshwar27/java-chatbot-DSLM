import Fastify from 'fastify';
import cors from '@fastify/cors';
import dotenv from 'dotenv';
import { pool } from './db/pool';
import { answerQuestion } from './rag/answer';
import { Difficulty, getQuestions, getTopics } from './rag/questionBank';
import { evaluateInterviewAnswer, startInterviewQuestion } from './rag/interview';

dotenv.config();

const app = Fastify();
app.register(cors);

function parseDifficulty(value?: string): Difficulty | undefined {
  if (value === 'junior' || value === 'mid' || value === 'senior') return value;
  return undefined;
}

app.get('/health', async () => {
  return { status: 'ok' };
});

app.get('/db-check', async () => {
  const result = await pool.query('SELECT NOW()');
  return { dbTime: result.rows[0].now };
});

app.get('/api/topics', async () => {
  return { topics: getTopics() };
});

app.get('/api/interview/questions', async request => {
  const query = request.query as {
    topic?: string;
    difficulty?: string;
    search?: string;
    limit?: string;
  };

  let questions = getQuestions({
    topic: query.topic || undefined,
    difficulty: parseDifficulty(query.difficulty),
    search: query.search || undefined,
  });

  const limit = Number(query.limit);
  if (Number.isFinite(limit) && limit > 0) {
    questions = questions.slice(0, Math.floor(limit));
  }

  return { questions, total: questions.length };
});

app.post('/api/interview/start', async (request, reply) => {
  const body = (request.body ?? {}) as {
    topic?: string;
    difficulty?: string;
    askedIds?: string[];
    mode?: 'bank' | 'generated';
  };

  try {
    const prompt = await startInterviewQuestion({
      topic: body.topic || undefined,
      difficulty: parseDifficulty(body.difficulty),
      askedIds: Array.isArray(body.askedIds) ? body.askedIds : undefined,
      mode: body.mode === 'generated' ? 'generated' : 'bank',
    });
    return prompt;
  } catch (err) {
    reply.code(500);
    return { error: err instanceof Error ? err.message : 'Failed to start interview question' };
  }
});

app.post('/api/interview/evaluate', async (request, reply) => {
  const body = (request.body ?? {}) as {
    questionId?: string;
    question?: string;
    userAnswer?: string;
    topic?: string;
    difficulty?: string;
  };

  if (!body.question?.trim() || !body.userAnswer?.trim()) {
    reply.code(400);
    return { error: 'Both "question" and "userAnswer" are required' };
  }

  try {
    const evaluation = await evaluateInterviewAnswer({
      questionId: body.questionId || undefined,
      question: body.question.trim(),
      userAnswer: body.userAnswer.trim(),
      topic: body.topic || undefined,
      difficulty: parseDifficulty(body.difficulty),
    });
    return evaluation;
  } catch (err) {
    reply.code(502);
    return {
      error:
        err instanceof Error
          ? err.message
          : 'Failed to evaluate answer. Check that Ollama is running.',
    };
  }
});

app.post('/api/chat', async (request, reply) => {
  const body = (request.body ?? {}) as { question?: string; topic?: string };

  if (!body.question?.trim()) {
    reply.code(400);
    return { error: 'Missing "question" in request body' };
  }

  try {
    const result = await answerQuestion(body.question.trim(), body.topic || undefined);
    return result;
  } catch (err) {
    reply.code(502);
    return {
      error:
        err instanceof Error
          ? err.message
          : 'Failed to answer question. Check that Postgres and Ollama are running.',
    };
  }
});

const PORT = Number(process.env.PORT) || 4000;

app.listen({ port: PORT }, (err, address) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`Server running at ${address}`);
});