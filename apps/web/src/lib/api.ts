export type Difficulty = 'junior' | 'mid' | 'senior';

export interface TopicInfo {
  id: string;
  label: string;
  source: string;
  description: string;
  questionCount: number;
}

export interface SourceRef {
  source: string;
  distance: number;
}

export interface ChatResponse {
  answer: string;
  sources: SourceRef[];
}

export interface InterviewQuestionItem {
  id: string;
  topicId: string;
  topicLabel: string;
  source: string;
  question: string;
  referenceAnswer: string;
  difficulty: Difficulty;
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

export type InterviewVerdict = 'strong' | 'good' | 'needs_work';

export interface EvaluateInterviewResponse {
  score: number;
  verdict: InterviewVerdict;
  feedback: string;
  strengths: string[];
  missingPoints: string[];
  modelAnswer: string;
  followUpQuestion: string;
  sources: SourceRef[];
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(
  /\/+$/,
  ''
);

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      // Keep default status error message
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export function fetchTopics(): Promise<{ topics: TopicInfo[] }> {
  return requestJson('/api/topics');
}

export function askChatQuestion(question: string, topic?: string): Promise<ChatResponse> {
  return requestJson('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ question, topic: topic || undefined }),
  });
}

export function fetchInterviewQuestions(params?: {
  topic?: string;
  difficulty?: Difficulty | '';
  search?: string;
}): Promise<{ questions: InterviewQuestionItem[]; total: number }> {
  const qs = new URLSearchParams();
  if (params?.topic) qs.set('topic', params.topic);
  if (params?.difficulty) qs.set('difficulty', params.difficulty);
  if (params?.search?.trim()) qs.set('search', params.search.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return requestJson(`/api/interview/questions${suffix}`);
}

export function startInterview(payload: {
  topic?: string;
  difficulty?: Difficulty | '';
  askedIds?: string[];
  mode?: 'bank' | 'generated';
}): Promise<StartInterviewResponse> {
  return requestJson('/api/interview/start', {
    method: 'POST',
    body: JSON.stringify({
      topic: payload.topic || undefined,
      difficulty: payload.difficulty || undefined,
      askedIds: payload.askedIds,
      mode: payload.mode ?? 'bank',
    }),
  });
}

export function evaluateAnswer(payload: {
  questionId?: string;
  question: string;
  userAnswer: string;
  topic?: string;
  difficulty?: Difficulty;
}): Promise<EvaluateInterviewResponse> {
  return requestJson('/api/interview/evaluate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
