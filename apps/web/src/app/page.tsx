'use client';

import { useState, useRef, useEffect } from 'react';

interface Source {
  source: string;
  distance: number;
}

interface Exchange {
  question: string;
  answer: string;
  sources?: Source[];
  ticketNo: number;
}

export default function Home() {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const ticketCounter = useRef(1000);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [exchanges, loading]);

  async function sendMessage(question: string) {
    const q = question.trim();
    if (!q || loading) return;

    setInput('');
    setLoading(true);
    ticketCounter.current += 1;
    const ticketNo = ticketCounter.current;

    try {
      const res = await fetch('http://localhost:4000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });

      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const data = await res.json();

      setExchanges(prev => [
        ...prev,
        { question: q, answer: data.answer, sources: data.sources, ticketNo },
      ]);
    } catch {
      setExchanges(prev => [
        ...prev,
        {
          question: q,
          answer: 'COUNTER CLOSED — could not reach the server. Check that the backend is running.',
          ticketNo,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') sendMessage(input);
  }

  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        maxWidth: 700,
        margin: '0 auto',
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: '32px 24px 20px',
          borderBottom: `1px solid var(--bean)`,
          textAlign: 'center',
        }}
      >
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 26,
            fontWeight: 600,
            margin: '0 0 4px',
            color: 'var(--foam)',
          }}
        >
          Java Bar
        </h1>
        <p style={{ fontSize: 12, color: 'var(--mocha)', margin: 0 }}>
          interview prep counter
        </p>
      </header>

      {/* Ticket stack */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '28px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {exchanges.length === 0 && (
          <p style={{ color: 'var(--mocha)', fontSize: 13, marginTop: 60 }}>
            Order up — ask a Java question to get started.
          </p>
        )}

        {exchanges.map(ex => (
          <div
            key={ex.ticketNo}
            style={{
              width: '100%',
              maxWidth: 620,
              marginBottom: 24,
              animation: 'unfurl 0.25s ease-out',
            }}
          >
            <div
              style={{
                background: 'var(--ticket)',
                border: `1px solid var(--bean)`,
                borderBottom: 'none',
                padding: '18px 20px 16px',
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--mocha)',
                  marginBottom: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>TICKET #{ex.ticketNo}</span>
                <span>JAVA BAR</span>
              </div>

              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 17,
                  fontWeight: 500,
                  margin: '0 0 14px',
                  color: 'var(--foam)',
                }}
              >
                {ex.question}
              </p>

              <p
                style={{
                  fontSize: 13,
                  lineHeight: 1.7,
                  whiteSpace: 'pre-wrap',
                  color: 'var(--foam)',
                  margin: 0,
                }}
              >
                {ex.answer}
              </p>

              {ex.sources && ex.sources.length > 0 && (
                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 10,
                    borderTop: `1px dashed var(--bean)`,
                    fontSize: 11,
                    color: 'var(--brass)',
                  }}
                >
                  ▸ brewed from: {ex.sources.map(s => s.source).join(', ')}
                </div>
              )}
            </div>

            {/* torn edge */}
            <div
              style={{
                height: 8,
                background:
                  'linear-gradient(-45deg, var(--espresso) 6px, transparent 0), linear-gradient(45deg, var(--espresso) 6px, var(--ticket) 0)',
                backgroundSize: '12px 12px',
                backgroundPosition: 'left top',
                backgroundRepeat: 'repeat-x',
              }}
            />
          </div>
        ))}

        {loading && (
          <p style={{ color: 'var(--mocha)', fontSize: 12, alignSelf: 'center' }}>
            brewing your answer...
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Register slot input */}
      <div
        style={{
          borderTop: `1px solid var(--bean)`,
          padding: '16px 24px 24px',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div style={{ width: '100%', maxWidth: 620, display: 'flex', gap: 8 }}>
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="place your order..."
            disabled={loading}
            style={{
              flex: 1,
              background: 'var(--ticket)',
              border: `1px solid var(--bean)`,
              color: 'var(--foam)',
              padding: '10px 14px',
              fontSize: 13,
              outline: 'none',
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading}
            style={{
              background: 'var(--brass)',
              border: 'none',
              color: 'var(--espresso)',
              fontWeight: 600,
              fontSize: 13,
              padding: '10px 18px',
              opacity: loading ? 0.5 : 1,
            }}
          >
            order
          </button>
        </div>
      </div>
    </main>
  );
}