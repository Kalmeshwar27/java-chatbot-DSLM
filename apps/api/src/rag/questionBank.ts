import fs from 'fs';
import path from 'path';

export type Difficulty = 'junior' | 'mid' | 'senior';

export interface TopicInfo {
  id: string;
  label: string;
  source: string;
  description: string;
  questionCount: number;
}

export interface InterviewQuestion {
  id: string;
  topicId: string;
  topicLabel: string;
  source: string;
  question: string;
  referenceAnswer: string;
  difficulty: Difficulty;
}

const DOCS_DIR = path.resolve(__dirname, '../../../../data/raw-docs');

const TOPIC_DIFFICULTY: Record<string, Difficulty> = {
  'oop-concepts': 'junior',
  'collections': 'junior',
  'exception-handling': 'junior',
  'strings-and-immutability': 'junior',
  'equals-hashcode-contract': 'mid',
  'generics': 'mid',
  'streams-api': 'mid',
  'spring-boot-basics': 'mid',
  'rest-api-and-spring-security': 'mid',
  'testing-and-debugging': 'mid',
  'design-patterns': 'mid',
  'coding-interview-patterns': 'mid',
  'multithreading': 'mid',
  'jvm-memory': 'senior',
  'java-8-to-21-features': 'senior',
  'concurrency-advanced': 'senior',
  'jdbc-jpa-hibernate': 'senior',
};

const SENIOR_KEYWORDS = [
  'pinning',
  'virtual thread',
  'n+1',
  'optimistic',
  'pessimistic',
  'threadpoolexecutor',
  'deadlock',
  'volatile',
  'concurrenthashmap',
  'completablefuture',
  'proxy',
  'self-invocation',
  'outofmemoryerror',
  'major/full gc',
  'generations',
  'heap dump',
  'testcontainers',
  'sealed',
  'lru',
  'prefix sum',
];

const JUNIOR_KEYWORDS = [
  'what is the difference between `==` and `.equals()`',
  'what is the difference between an abstract class and an interface',
  'what is method overloading vs overriding',
  'can a constructor be overridden',
  'what is the `this` keyword',
  'throw and throws',
  'is arraylist thread-safe',
  'what is the difference between process and thread',
  'authentication and authorization',
  '401',
  'arraydeque',
];

function inferDifficulty(topicId: string, question: string): Difficulty {
  const q = question.toLowerCase();
  if (SENIOR_KEYWORDS.some(k => q.includes(k))) return 'senior';
  if (JUNIOR_KEYWORDS.some(k => q.includes(k))) return 'junior';
  return TOPIC_DIFFICULTY[topicId] ?? 'mid';
}

function titleToLabel(rawTitle: string, fileName: string): string {
  const cleaned = rawTitle
    .replace(/^Java\s+(?!\d)/i, '')
    .replace(/\s+in\s+Java$/i, '')
    .trim();
  if (cleaned.length > 0) return cleaned;
  return fileName
    .replace(/\.(md|txt)$/i, '')
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function parseDoc(filePath: string): { topic: TopicInfo; questions: InterviewQuestion[]; rawText: string } {
  const source = path.basename(filePath);
  const topicId = source.replace(/\.(md|txt)$/i, '');
  const rawText = fs.readFileSync(filePath, 'utf-8').replace(/\r\n/g, '\n');

  const lines = rawText.split('\n');
  const titleLine = lines.find(l => l.startsWith('# ')) ?? `# ${topicId}`;
  const label = titleToLabel(titleLine.replace(/^#\s+/, ''), source);

  const firstPara = lines
    .slice(lines.indexOf(titleLine) + 1)
    .find(l => l.trim().length > 0 && !l.startsWith('#'));
  const description = firstPara?.trim() ?? `Interview notes on ${label}.`;

  const questions: InterviewQuestion[] = [];
  const qaHeadingIndex = lines.findIndex(l => /^##\s+Common Interview Questions/i.test(l.trim()));

  if (qaHeadingIndex !== -1) {
    for (let i = qaHeadingIndex + 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith('## ')) break;
      const match = line.match(/^-\s+\*\*(.+?)\*\*\s*(.+)$/);
      if (!match) continue;

      const question = match[1].trim();
      const referenceAnswer = match[2].trim();
      const idx = questions.length + 1;

      questions.push({
        id: `${topicId}::${idx}`,
        topicId,
        topicLabel: label,
        source,
        question,
        referenceAnswer,
        difficulty: inferDifficulty(topicId, question),
      });
    }
  }

  return {
    topic: {
      id: topicId,
      label,
      source,
      description,
      questionCount: questions.length,
    },
    questions,
    rawText,
  };
}

let cachedData: {
  topics: TopicInfo[];
  questions: InterviewQuestion[];
  docsBySource: Map<string, string>;
} | null = null;

function loadKnowledgeBase() {
  if (cachedData) return cachedData;

  if (!fs.existsSync(DOCS_DIR)) {
    return {
      topics: [] as TopicInfo[],
      questions: [] as InterviewQuestion[],
      docsBySource: new Map<string, string>(),
    };
  }

  const files = fs
    .readdirSync(DOCS_DIR)
    .filter(f => f.endsWith('.md') || f.endsWith('.txt'))
    .sort();

  const topics: TopicInfo[] = [];
  const questions: InterviewQuestion[] = [];
  const docsBySource = new Map<string, string>();

  for (const file of files) {
    const parsed = parseDoc(path.join(DOCS_DIR, file));
    topics.push(parsed.topic);
    questions.push(...parsed.questions);
    docsBySource.set(parsed.topic.source, parsed.rawText);
  }

  cachedData = { topics, questions, docsBySource };
  return cachedData;
}

export function getTopics(): TopicInfo[] {
  return loadKnowledgeBase().topics;
}

export function getSourceForTopic(topicId?: string): string | undefined {
  if (!topicId) return undefined;
  const topic = getTopics().find(t => t.id === topicId || t.source === topicId);
  return topic?.source;
}

export function getQuestions(filters?: {
  topic?: string;
  difficulty?: Difficulty;
  search?: string;
}): InterviewQuestion[] {
  let list = loadKnowledgeBase().questions;

  if (filters?.topic) {
    list = list.filter(q => q.topicId === filters.topic || q.source === filters.topic);
  }

  if (filters?.difficulty) {
    list = list.filter(q => q.difficulty === filters.difficulty);
  }

  if (filters?.search) {
    const needle = filters.search.trim().toLowerCase();
    if (needle) {
      list = list.filter(
        q =>
          q.question.toLowerCase().includes(needle) ||
          q.referenceAnswer.toLowerCase().includes(needle) ||
          q.topicLabel.toLowerCase().includes(needle)
      );
    }
  }

  return list;
}

export function getQuestionById(id: string): InterviewQuestion | undefined {
  return loadKnowledgeBase().questions.find(q => q.id === id);
}

export function getLocalDocExcerpt(source: string, maxChars = 2400): string {
  const raw = loadKnowledgeBase().docsBySource.get(source);
  if (!raw) return '';
  return raw.slice(0, maxChars).trim();
}
