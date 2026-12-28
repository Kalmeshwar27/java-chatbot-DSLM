import { askOllama } from '../ollama/chat';
import { retrieveRelevantChunks } from './retrieve';
import {
  Difficulty,
  InterviewQuestion,
  getLocalDocExcerpt,
  getQuestionById,
  getQuestions,
  getSourceForTopic,
  getTopics,
} from './questionBank';

export interface StartInterviewRequest {
  topic?: string;
  difficulty?: Difficulty;
  askedIds?: string[];
  mode?: 'bank' | 'generated';
}

export interface StartInterviewResponse {
  questionId?: string;
  question: string;
  topicId: string;
  topicLabel: string;
  source: string;
  difficulty: Difficulty;
  remainingInPool: number;
}

export interface EvaluateInterviewRequest {
  questionId?: string;
  question: string;
  userAnswer: string;
  topic?: string;
  difficulty?: Difficulty;
}

export type InterviewVerdict = 'strong' | 'good' | 'needs_work';

export interface EvaluateInterviewResponse {
  score: number;
  verdict: InterviewVerdict;
  feedback: string;
  strengths: string[];
  missingPoints: string[];
  modelAnswer: string;
  followUpQuestion: string;
  sources: Array<{ source: string; distance: number }>;
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export async function startInterviewQuestion(
  req: StartInterviewRequest
): Promise<StartInterviewResponse> {
  const askedSet = new Set(req.askedIds ?? []);

  // Narrow by topic & difficulty, relaxing difficulty if a topic has none at that tier
  let pool = getQuestions({ topic: req.topic, difficulty: req.difficulty });
  if (pool.length === 0 && req.difficulty) {
    pool = getQuestions({ topic: req.topic });
  }
  if (pool.length === 0) {
    pool = getQuestions();
  }

  const unasked = pool.filter(q => !askedSet.has(q.id));
  const candidates = unasked.length > 0 ? unasked : pool;

  if (req.mode === 'generated') {
    const topics = getTopics();
    const chosenTopic =
      topics.find(t => t.id === req.topic || t.source === req.topic) ??
      (topics.length > 0 ? pickRandom(topics) : undefined);

    if (chosenTopic) {
      const difficulty = req.difficulty ?? 'mid';
      const excerpt = getLocalDocExcerpt(chosenTopic.source, 2000);
      const prompt = `You are a senior Java interviewer conducting a mock interview.
Using the study notes below, write ONE realistic ${difficulty}-level interview question about "${chosenTopic.label}".
Return ONLY the question text—no preamble, no answer, no quotes.

Study notes:
${excerpt}

Question:`;

      try {
        const generated = (await askOllama(prompt)).trim().replace(/^["']|["']$/g, '');
        if (generated.length >= 12) {
          return {
            question: generated,
            topicId: chosenTopic.id,
            topicLabel: chosenTopic.label,
            source: chosenTopic.source,
            difficulty,
            remainingInPool: Math.max(unasked.length, 0),
          };
        }
      } catch {
        // Fall through to curated question bank if Ollama is unavailable
      }
    }
  }

  if (candidates.length === 0) {
    throw new Error('No interview questions available in the knowledge base.');
  }

  const selected: InterviewQuestion = pickRandom(candidates);
  return {
    questionId: selected.id,
    question: selected.question,
    topicId: selected.topicId,
    topicLabel: selected.topicLabel,
    source: selected.source,
    difficulty: selected.difficulty,
    remainingInPool: Math.max(unasked.length - 1, 0),
  };
}

function clampScore(value: unknown, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(1, Math.min(10, Math.round(num)));
}

function verdictFromScore(score: number): InterviewVerdict {
  if (score >= 8) return 'strong';
  if (score >= 5) return 'good';
  return 'needs_work';
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => (typeof item === 'string' ? item.trim() : ''))
    .filter(item => item.length > 0)
    .slice(0, 5);
}

function parseJsonObject(raw: string): Record<string, unknown> | null {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : raw.trim();

  try {
    return JSON.parse(candidate) as Record<string, unknown>;
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function evaluateInterviewAnswer(
  req: EvaluateInterviewRequest
): Promise<EvaluateInterviewResponse> {
  const bankQuestion = req.questionId ? getQuestionById(req.questionId) : undefined;
  const sourceFilter = bankQuestion?.source ?? getSourceForTopic(req.topic);

  let context = '';
  let sources: Array<{ source: string; distance: number }> = [];

  try {
    const chunks = await retrieveRelevantChunks(req.question, 4, sourceFilter);
    if (chunks.length > 0) {
      context = chunks
        .map((c, i) => `[${i + 1}] (source: ${c.source})\n${c.chunkText}`)
        .join('\n\n');
      const deduped = new Map<string, number>();
      for (const c of chunks) {
        const prev = deduped.get(c.source);
        if (prev === undefined || c.distance < prev) deduped.set(c.source, c.distance);
      }
      sources = Array.from(deduped.entries()).map(([source, distance]) => ({ source, distance }));
    }
  } catch {
    // Graceful fallback to local markdown excerpt if Postgres/embeddings aren't available yet
  }

  if (!context && sourceFilter) {
    context = getLocalDocExcerpt(sourceFilter, 2400);
    sources = [{ source: sourceFilter, distance: 0 }];
  }

  const referenceSection = bankQuestion
    ? `\nReference Answer:\n${bankQuestion.referenceAnswer}\n`
    : '';

  const prompt = `You are a fair, constructive senior Java interviewer grading a candidate's answer.
Evaluate the candidate's answer strictly using the Reference Answer and Context below.

Question (${req.difficulty ?? bankQuestion?.difficulty ?? 'mid'} level):
${req.question}

Candidate's Answer:
${req.userAnswer}
${referenceSection}
Context:
${context || 'Use standard Java interview knowledge.'}

Respond with valid JSON ONLY matching this exact shape:
{
  "score": <integer from 1 to 10>,
  "feedback": "<2-3 concise sentences of constructive feedback>",
  "strengths": ["<point 1>", "<point 2>"],
  "missingPoints": ["<missing or inaccurate detail 1>", "<detail 2>"],
  "modelAnswer": "<clear, interview-ready answer in 2-5 sentences>",
  "followUpQuestion": "<one natural follow-up question digging deeper>"
}`;

  const rawResponse = await askOllama(prompt);
  const parsed = parseJsonObject(rawResponse);

  if (parsed) {
    const score = clampScore(parsed.score, 6);
    const modelAnswer =
      typeof parsed.modelAnswer === 'string' && parsed.modelAnswer.trim()
        ? parsed.modelAnswer.trim()
        : bankQuestion?.referenceAnswer ?? 'Review the source notes for a concise model answer.';

    return {
      score,
      verdict: verdictFromScore(score),
      feedback:
        typeof parsed.feedback === 'string' && parsed.feedback.trim()
          ? parsed.feedback.trim()
          : 'Good effort. Compare your response with the model answer below to spot any gaps.',
      strengths: toStringArray(parsed.strengths),
      missingPoints: toStringArray(parsed.missingPoints),
      modelAnswer,
      followUpQuestion:
        typeof parsed.followUpQuestion === 'string' && parsed.followUpQuestion.trim()
          ? parsed.followUpQuestion.trim()
          : 'How would this behave under high concurrency or large data volumes?',
      sources,
    };
  }

  // Fallback when small local LLM doesn't return parseable JSON
  const fallbackScore = 5;
  return {
    score: fallbackScore,
    verdict: verdictFromScore(fallbackScore),
    feedback: rawResponse.trim() || 'Could not parse structured feedback. Compare your answer with the model answer below.',
    strengths: [],
    missingPoints: [],
    modelAnswer: bankQuestion?.referenceAnswer ?? 'Review the source notes for this topic.',
    followUpQuestion: 'Can you give a concrete code or production example of this concept?',
    sources,
  };
}
