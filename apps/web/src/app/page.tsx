'use client';

import { useState, useRef, useEffect, Fragment } from 'react';
import {
  Difficulty,
  EvaluateInterviewResponse,
  InterviewQuestionItem,
  SourceRef,
  StartInterviewResponse,
  TopicInfo,
  askChatQuestion,
  evaluateAnswer,
  fetchInterviewQuestions,
  fetchTopics,
  startInterview,
} from '@/lib/api';

type TabMode = 'ask' | 'bank' | 'mock';

interface Exchange {
  question: string;
  answer: string;
  sources?: SourceRef[];
  topicLabel?: string;
  ticketNo: number;
}

interface MockRoundRecord {
  ticketNo: number;
  question: string;
  topicLabel: string;
  difficulty: Difficulty;
  userAnswer: string;
  evaluation: EvaluateInterviewResponse;
}

const STARTER_PROMPTS = [
  'What is the difference between map() and flatMap() in Java Streams?',
  'Does volatile make counter++ thread-safe? Explain why.',
  'How do you fix the N+1 query problem in JPA/Hibernate?',
  'What is the difference between platform threads and virtual threads?',
];

function renderRichText(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function formatVerdict(verdict: EvaluateInterviewResponse['verdict']): string {
  if (verdict === 'strong') return 'Strong Answer';
  if (verdict === 'good') return 'Solid Start';
  return 'Needs Work';
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabMode>('ask');
  const [topics, setTopics] = useState<TopicInfo[]>([]);
  const [topicsError, setTopicsError] = useState('');

  // Shared ticket counter
  const ticketCounter = useRef(1000);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Ask Counter state
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatTopic, setChatTopic] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Q&A Menu state
  const [bankQuestions, setBankQuestions] = useState<InterviewQuestionItem[]>([]);
  const [bankTopic, setBankTopic] = useState('');
  const [bankDifficulty, setBankDifficulty] = useState<Difficulty | ''>('');
  const [bankSearch, setBankSearch] = useState('');
  const [bankLoading, setBankLoading] = useState(false);
  const [bankError, setBankError] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  // Mock Interview state
  const [mockTopic, setMockTopic] = useState('');
  const [mockDifficulty, setMockDifficulty] = useState<Difficulty | ''>('');
  const [mockMode, setMockMode] = useState<'bank' | 'generated'>('bank');
  const [activeQuestion, setActiveQuestion] = useState<StartInterviewResponse | null>(null);
  const [askedIds, setAskedIds] = useState<string[]>([]);
  const [userAnswer, setUserAnswer] = useState('');
  const [mockLoading, setMockLoading] = useState(false);
  const [mockError, setMockError] = useState('');
  const [rounds, setRounds] = useState<MockRoundRecord[]>([]);
  const [showModelAnswer, setShowModelAnswer] = useState<Record<number, boolean>>({});

  useEffect(() => {
    fetchTopics()
      .then(res => setTopics(res.topics))
      .catch(() => setTopicsError('Could not load topics. Check that the API server is running.'));
  }, []);

  useEffect(() => {
    if (activeTab === 'ask') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [exchanges, chatLoading, activeTab]);

  useEffect(() => {
    if (activeTab !== 'bank') return;
    let cancelled = false;
    setBankLoading(true);
    setBankError('');

    fetchInterviewQuestions({
      topic: bankTopic || undefined,
      difficulty: bankDifficulty,
      search: bankSearch,
    })
      .then(res => {
        if (!cancelled) setBankQuestions(res.questions);
      })
      .catch(err => {
        if (!cancelled) setBankError(err instanceof Error ? err.message : 'Failed to load Q&A bank');
      })
      .finally(() => {
        if (!cancelled) setBankLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, bankTopic, bankDifficulty, bankSearch]);

  function nextTicket(): number {
    ticketCounter.current += 1;
    return ticketCounter.current;
  }

  async function sendChatMessage(question: string) {
    const q = question.trim();
    if (!q || chatLoading) return;

    setChatInput('');
    setChatLoading(true);
    const ticketNo = nextTicket();
    const selectedTopicLabel = topics.find(t => t.id === chatTopic)?.label;

    try {
      const data = await askChatQuestion(q, chatTopic || undefined);
      setExchanges(prev => [
        ...prev,
        {
          question: q,
          answer: data.answer,
          sources: data.sources,
          topicLabel: selectedTopicLabel,
          ticketNo,
        },
      ]);
    } catch (err) {
      setExchanges(prev => [
        ...prev,
        {
          question: q,
          answer: `COUNTER CLOSED — ${err instanceof Error ? err.message : 'could not reach the server. Check that the backend, Postgres, and Ollama are running.'}`,
          topicLabel: selectedTopicLabel,
          ticketNo,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  async function handleStartMock(overrideQuestion?: StartInterviewResponse) {
    setMockError('');
    setUserAnswer('');

    if (overrideQuestion) {
      setActiveQuestion(overrideQuestion);
      if (overrideQuestion.questionId) {
        setAskedIds(prev =>
          prev.includes(overrideQuestion.questionId!) ? prev : [...prev, overrideQuestion.questionId!]
        );
      }
      setActiveTab('mock');
      return;
    }

    setMockLoading(true);
    try {
      const q = await startInterview({
        topic: mockTopic || undefined,
        difficulty: mockDifficulty,
        askedIds,
        mode: mockMode,
      });
      setActiveQuestion(q);
      if (q.questionId) {
        setAskedIds(prev => [...prev, q.questionId!]);
      }
    } catch (err) {
      setMockError(err instanceof Error ? err.message : 'Failed to fetch an interview question.');
    } finally {
      setMockLoading(false);
    }
  }

  async function handleSubmitMockAnswer() {
    if (!activeQuestion || !userAnswer.trim() || mockLoading) return;

    setMockLoading(true);
    setMockError('');
    const submitted = userAnswer.trim();

    try {
      const evaluation = await evaluateAnswer({
        questionId: activeQuestion.questionId,
        question: activeQuestion.question,
        userAnswer: submitted,
        topic: activeQuestion.topicId,
        difficulty: activeQuestion.difficulty,
      });

      const ticketNo = nextTicket();
      setRounds(prev => [
        {
          ticketNo,
          question: activeQuestion.question,
          topicLabel: activeQuestion.topicLabel,
          difficulty: activeQuestion.difficulty,
          userAnswer: submitted,
          evaluation,
        },
        ...prev,
      ]);
      setUserAnswer('');
    } catch (err) {
      setMockError(err instanceof Error ? err.message : 'Could not evaluate your answer.');
    } finally {
      setMockLoading(false);
    }
  }

  function handlePracticeFromBank(item: InterviewQuestionItem) {
    void handleStartMock({
      questionId: item.id,
      question: item.question,
      topicId: item.topicId,
      topicLabel: item.topicLabel,
      source: item.source,
      difficulty: item.difficulty,
      remainingInPool: 0,
    });
  }

  function handleAskFollowUp(round: MockRoundRecord) {
    setActiveQuestion({
      question: round.evaluation.followUpQuestion,
      topicId: mockTopic || '',
      topicLabel: `${round.topicLabel} · Follow-Up`,
      source: round.evaluation.sources[0]?.source ?? '',
      difficulty: round.difficulty,
      remainingInPool: 0,
    });
    setUserAnswer('');
    setMockError('');
  }

  const totalQuestionsCount = topics.reduce((sum, t) => sum + t.questionCount, 0);
  const avgScore =
    rounds.length > 0
      ? (rounds.reduce((sum, r) => sum + r.evaluation.score, 0) / rounds.length).toFixed(1)
      : '—';
  const strongCount = rounds.filter(r => r.evaluation.verdict === 'strong').length;

  return (
    <main className="app-shell">
      <header className="bar-header">
        <h1 className="bar-title">Java Bar</h1>
        <p className="bar-subtitle">
          interview prep counter · {topics.length || 17} topics · {totalQuestionsCount || '70+'} Q&amp;A
        </p>

        <nav className="tab-nav" aria-label="Workspace modes">
          <button
            id="tab-ask"
            type="button"
            className={`tab-btn ${activeTab === 'ask' ? 'active' : ''}`}
            onClick={() => setActiveTab('ask')}
          >
            Ask Counter
          </button>
          <button
            id="tab-bank"
            type="button"
            className={`tab-btn ${activeTab === 'bank' ? 'active' : ''}`}
            onClick={() => setActiveTab('bank')}
          >
            Q&amp;A Menu
          </button>
          <button
            id="tab-mock"
            type="button"
            className={`tab-btn ${activeTab === 'mock' ? 'active' : ''}`}
            onClick={() => setActiveTab('mock')}
          >
            Mock Interview
          </button>
        </nav>
      </header>

      <div className="workspace-scroll">
        <div className="column-wrap">
          {topicsError && <div className="error-banner">{topicsError}</div>}

          {/* TAB 1: ASK COUNTER */}
          {activeTab === 'ask' && (
            <>
              {exchanges.length === 0 && (
                <div className="empty-state">
                  <p>Order up — ask a Java interview question grounded in the knowledge base.</p>
                  <div className="starter-grid">
                    {STARTER_PROMPTS.map(prompt => (
                      <button
                        key={prompt}
                        type="button"
                        className="starter-btn"
                        onClick={() => void sendChatMessage(prompt)}
                      >
                        ▸ {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {exchanges.map(ex => (
                <article key={ex.ticketNo} className="ticket">
                  <div className="ticket-body">
                    <div className="ticket-meta">
                      <span>TICKET #{ex.ticketNo}</span>
                      <span>{ex.topicLabel ? ex.topicLabel.toUpperCase() : 'ALL TOPICS'}</span>
                    </div>
                    <h2 className="ticket-question">{renderRichText(ex.question)}</h2>
                    <p className="ticket-copy">{renderRichText(ex.answer)}</p>
                    {ex.sources && ex.sources.length > 0 && (
                      <div className="ticket-footer">
                        <span>▸ brewed from: {ex.sources.map(s => s.source).join(', ')}</span>
                      </div>
                    )}
                  </div>
                  <div className="torn-edge" />
                </article>
              ))}

              {chatLoading && (
                <p className="empty-state" style={{ padding: '12px 0' }}>
                  brewing your answer...
                </p>
              )}
              <div ref={bottomRef} />
            </>
          )}

          {/* TAB 2: Q&A MENU */}
          {activeTab === 'bank' && (
            <>
              <div className="controls-bar">
                <select
                  id="bank-topic-select"
                  className="control-select"
                  value={bankTopic}
                  onChange={e => setBankTopic(e.target.value)}
                  aria-label="Filter Q&A by topic"
                >
                  <option value="">All Topics</option>
                  {topics.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.label} ({t.questionCount})
                    </option>
                  ))}
                </select>

                <select
                  id="bank-difficulty-select"
                  className="control-select"
                  value={bankDifficulty}
                  onChange={e => setBankDifficulty(e.target.value as Difficulty | '')}
                  aria-label="Filter Q&A by difficulty"
                >
                  <option value="">Any Level</option>
                  <option value="junior">Junior</option>
                  <option value="mid">Mid</option>
                  <option value="senior">Senior</option>
                </select>

                <input
                  id="bank-search-input"
                  type="text"
                  className="control-input"
                  placeholder="Search questions or keywords..."
                  value={bankSearch}
                  onChange={e => setBankSearch(e.target.value)}
                />
              </div>

              {bankError && <div className="error-banner">{bankError}</div>}

              {bankLoading ? (
                <p className="empty-state">loading Q&amp;A menu...</p>
              ) : bankQuestions.length === 0 ? (
                <p className="empty-state">No questions match those filters.</p>
              ) : (
                <>
                  <p className="bar-subtitle" style={{ marginBottom: 14 }}>
                    Showing {bankQuestions.length} interview question{bankQuestions.length === 1 ? '' : 's'}
                  </p>
                  {bankQuestions.map(item => {
                    const isOpen = !!revealedIds[item.id];
                    return (
                      <article key={item.id} className="ticket">
                        <div className="ticket-body">
                          <div className="ticket-meta">
                            <span>{item.topicLabel.toUpperCase()}</span>
                            <span className={`badge badge-${item.difficulty}`}>{item.difficulty}</span>
                          </div>
                          <h2 className="ticket-question">{renderRichText(item.question)}</h2>

                          {isOpen && (
                            <p className="ticket-copy">{renderRichText(item.referenceAnswer)}</p>
                          )}

                          <div className="ticket-footer">
                            <div className="action-row" style={{ marginTop: 0 }}>
                              <button
                                type="button"
                                className="btn-secondary"
                                onClick={() =>
                                  setRevealedIds(prev => ({ ...prev, [item.id]: !prev[item.id] }))
                                }
                              >
                                {isOpen ? 'Hide Answer' : 'Reveal Answer'}
                              </button>
                              <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => handlePracticeFromBank(item)}
                              >
                                Practice in Mock Mode
                              </button>
                            </div>
                            <span>{item.source}</span>
                          </div>
                        </div>
                        <div className="torn-edge" />
                      </article>
                    );
                  })}
                </>
              )}
            </>
          )}

          {/* TAB 3: MOCK INTERVIEW */}
          {activeTab === 'mock' && (
            <>
              <div className="stats-strip">
                <div className="stat-box">
                  <div className="stat-value">{rounds.length}</div>
                  <div className="stat-label">Answered</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">{avgScore}</div>
                  <div className="stat-label">Avg / 10</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">{strongCount}</div>
                  <div className="stat-label">Strong</div>
                </div>
              </div>

              <div className="controls-bar">
                <select
                  id="mock-topic-select"
                  className="control-select"
                  value={mockTopic}
                  onChange={e => setMockTopic(e.target.value)}
                  aria-label="Interview topic"
                >
                  <option value="">All Topics</option>
                  {topics.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>

                <select
                  id="mock-difficulty-select"
                  className="control-select"
                  value={mockDifficulty}
                  onChange={e => setMockDifficulty(e.target.value as Difficulty | '')}
                  aria-label="Interview difficulty"
                >
                  <option value="">Any Level</option>
                  <option value="junior">Junior</option>
                  <option value="mid">Mid</option>
                  <option value="senior">Senior</option>
                </select>

                <select
                  id="mock-mode-select"
                  className="control-select"
                  value={mockMode}
                  onChange={e => setMockMode(e.target.value as 'bank' | 'generated')}
                  aria-label="Question source mode"
                >
                  <option value="bank">Curated Bank</option>
                  <option value="generated">AI Generated</option>
                </select>

                <button
                  id="start-mock-btn"
                  type="button"
                  className="btn-primary"
                  disabled={mockLoading}
                  onClick={() => void handleStartMock()}
                >
                  {activeQuestion ? 'Next Question' : 'Start Interview'}
                </button>
              </div>

              {mockError && <div className="error-banner">{mockError}</div>}

              {!activeQuestion && rounds.length === 0 && (
                <div className="empty-state">
                  Pick a topic and level above, then hit <strong>Start Interview</strong> to get graded feedback on your answers.
                </div>
              )}

              {activeQuestion && (
                <article className="ticket">
                  <div className="ticket-body">
                    <div className="ticket-meta">
                      <span>ACTIVE INTERVIEW · {activeQuestion.topicLabel.toUpperCase()}</span>
                      <span className={`badge badge-${activeQuestion.difficulty}`}>
                        {activeQuestion.difficulty}
                      </span>
                    </div>
                    <h2 className="ticket-question">{renderRichText(activeQuestion.question)}</h2>

                    <textarea
                      id="mock-answer-input"
                      className="answer-area"
                      placeholder="Write your answer as you would explain it to an interviewer... (Ctrl/Cmd + Enter to submit)"
                      value={userAnswer}
                      disabled={mockLoading}
                      onChange={e => setUserAnswer(e.target.value)}
                      onKeyDown={e => {
                        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                          void handleSubmitMockAnswer();
                        }
                      }}
                    />

                    <div className="action-row">
                      <button
                        id="submit-mock-answer-btn"
                        type="button"
                        className="btn-primary"
                        disabled={mockLoading || !userAnswer.trim()}
                        onClick={() => void handleSubmitMockAnswer()}
                      >
                        {mockLoading ? 'Grading...' : 'Grade My Answer'}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        disabled={mockLoading}
                        onClick={() => void handleStartMock()}
                      >
                        Skip Question
                      </button>
                    </div>
                  </div>
                  <div className="torn-edge" />
                </article>
              )}

              {rounds.map(round => {
                const { evaluation } = round;
                const modelVisible = !!showModelAnswer[round.ticketNo];
                return (
                  <article key={round.ticketNo} className="ticket">
                    <div className="ticket-body">
                      <div className="ticket-meta">
                        <span>SCORECARD #{round.ticketNo} · {round.topicLabel.toUpperCase()}</span>
                        <span className={`badge badge-${round.difficulty}`}>{round.difficulty}</span>
                      </div>

                      <h3 className="ticket-question">{renderRichText(round.question)}</h3>

                      <div className="score-row">
                        <span className={`score-value score-${evaluation.verdict}`}>
                          {evaluation.score}/10
                        </span>
                        <span className="badge">{formatVerdict(evaluation.verdict)}</span>
                      </div>

                      <p className="ticket-copy">{renderRichText(evaluation.feedback)}</p>

                      {evaluation.strengths.length > 0 && (
                        <div className="feedback-section">
                          <div className="feedback-label">What went well</div>
                          <ul className="feedback-list">
                            {evaluation.strengths.map((s, i) => (
                              <li key={i}>{renderRichText(s)}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {evaluation.missingPoints.length > 0 && (
                        <div className="feedback-section">
                          <div className="feedback-label">To sharpen next time</div>
                          <ul className="feedback-list">
                            {evaluation.missingPoints.map((m, i) => (
                              <li key={i}>{renderRichText(m)}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="action-row">
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() =>
                            setShowModelAnswer(prev => ({
                              ...prev,
                              [round.ticketNo]: !prev[round.ticketNo],
                            }))
                          }
                        >
                          {modelVisible ? 'Hide Model Answer' : 'Show Model Answer'}
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => handleAskFollowUp(round)}
                        >
                          Answer Follow-Up
                        </button>
                      </div>

                      {modelVisible && (
                        <div className="feedback-section" style={{ marginTop: 12 }}>
                          <div className="feedback-label">Model Answer</div>
                          <p className="ticket-copy">{renderRichText(evaluation.modelAnswer)}</p>
                        </div>
                      )}

                      {evaluation.sources.length > 0 && (
                        <div className="ticket-footer">
                          <span>
                            ▸ graded against: {evaluation.sources.map(s => s.source).join(', ')}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="torn-edge" />
                  </article>
                );
              })}
            </>
          )}
        </div>
      </div>

      {/* Bottom composer bar only in Ask Counter mode */}
      {activeTab === 'ask' && (
        <div className="composer-bar">
          <div className="composer-inner">
            <select
              id="ask-topic-select"
              className="control-select"
              value={chatTopic}
              onChange={e => setChatTopic(e.target.value)}
              aria-label="Scope question to topic"
            >
              <option value="">All Topics</option>
              {topics.map(t => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>

            <input
              id="ask-input"
              type="text"
              className="control-input"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') void sendChatMessage(chatInput);
              }}
              placeholder="place your Java question..."
              disabled={chatLoading}
            />

            <button
              id="ask-submit-btn"
              type="button"
              className="btn-primary"
              disabled={chatLoading || !chatInput.trim()}
              onClick={() => void sendChatMessage(chatInput)}
            >
              order
            </button>
          </div>
        </div>
      )}
    </main>
  );
}