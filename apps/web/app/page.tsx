
'use client';

import { useEffect, useState } from 'react';
import {
  BrainCircuit,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Cloud,
  Cpu,
  Gauge,
  LayoutDashboard,
  LifeBuoy,
  Network,
  Settings,
  ShieldCheck,
  Users,
  Zap,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Search,
} from 'lucide-react';

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:4000/api/v1';

type AnomalyResult = {
  success: boolean;
  service: string;
  is_anomaly: boolean;
  anomaly_score: number;
  model: string;
  warning?: string;
};

export default function Home() {
  const [health, setHealth] = useState('Checking');

  const [question, setQuestion] = useState(
    'Summarize the current IT operations status.'
  );

  const [answer, setAnswer] = useState(
    'Ask ORBIT AI a question about your operations.'
  );

  const [provider, setProvider] = useState('openai');
  const [busy, setBusy] = useState(false);

  // ML anomaly detection state
  const [cpu, setCpu] = useState('95');
  const [memory, setMemory] = useState('90');
  const [requests, setRequests] = useState('500');
  const [errors, setErrors] = useState('25');

  const [mlBusy, setMlBusy] = useState(false);
  const [mlError, setMlError] = useState('');
  const [mlResult, setMlResult] =
    useState<AnomalyResult | null>(null);

  useEffect(() => {
    fetch(`${API}/health`)
      .then((response) => {
        if (!response.ok) throw new Error('API unavailable');
        return response.json();
      })
      .then((data) => {
        setHealth(
          data.status === 'ok' ? 'Operational' : 'Check API'
        );
      })
      .catch(() => setHealth('API offline'));
  }, []);

  async function askAI() {
    setBusy(true);
    setAnswer('ORBIT AI is analyzing your request...');

    try {
      const response = await fetch(`${API}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          provider,
          message: question,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'AI request failed');
      }

      setAnswer(data.answer || 'No response returned.');
    } catch (error) {
      setAnswer(
        error instanceof Error
          ? error.message
          : 'Could not connect to ORBIT AI.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function detectAnomaly(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const values = [cpu, memory, requests, errors].map(Number);

    if (
      values.some((value) => !Number.isFinite(value)) ||
      values[0] < 0 ||
      values[0] > 100 ||
      values[1] < 0 ||
      values[1] > 100 ||
      values[2] < 0 ||
      values[3] < 0
    ) {
      setMlError(
        'Enter valid values. CPU and memory must be between 0 and 100. Request and error rates cannot be negative.'
      );
      return;
    }

    setMlBusy(true);
    setMlError('');
    setMlResult(null);

    try {
      const response = await fetch(
        `${API}/ai/anomaly-detection`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            cpu_percent: values[0],
            memory_percent: values[1],
            request_rate: values[2],
            error_rate: values[3],
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Anomaly detection failed.'
        );
      }

      setMlResult(data);
    } catch (error) {
      setMlError(
        error instanceof Error
          ? error.message
          : 'Could not connect to the ML service.'
      );
    } finally {
      setMlBusy(false);
    }
  }

  const metrics = [
    ['Total employees', '524', '12 this month', Users],
    ['Active projects', '28', '4 this quarter', BriefcaseBusiness],
    ['Open incidents', '07', '3 need attention', LifeBuoy],
    ['Infrastructure health', '98.6%', '1.2% this week', Gauge],
  ] as const;

  const nav = [
    {
      label: 'OVERVIEW',
      items: [
        ['Overview', LayoutDashboard],
        ['Employees', Users],
        ['Projects', BriefcaseBusiness],
        ['Incidents', LifeBuoy],
      ],
    },
    {
      label: 'INTELLIGENCE',
      items: [
        ['AI Assistant', BrainCircuit],
        ['Infrastructure', Cloud],
        ['Analytics', ChartNoAxesCombined],
        ['Integrations', Network],
      ],
    },
    {
      label: 'ADMINISTRATION',
      items: [
        ['Security', ShieldCheck],
        ['Settings', Settings],
      ],
    },
  ] as const;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          ORBITAL <span>X</span>
        </div>

        <div className="eyebrow" style={{ marginTop: 7 }}>
          Enterprise command center
        </div>

        {nav.map((group) => (
          <div key={group.label}>
            <div className="nav-label">{group.label}</div>

            {group.items.map(([name, Icon], index) => (
              <div
                key={name}
                className={`nav-item ${
                  group.label === 'OVERVIEW' && index === 0
                    ? 'active'
                    : ''
                }`}
              >
                <Icon size={16} />
                {name}
              </div>
            ))}
          </div>
        ))}

        <div style={{ marginTop: 'auto' }} className="panel">
          <div
            style={{
              display: 'flex',
              gap: 8,
              alignItems: 'center',
              fontSize: 12,
              color: '#61e6c2',
            }}
          >
            <Zap size={15} />
            ORBIT AI CORE
          </div>

          <p
            style={{
              fontSize: 11,
              color: '#8292a9',
              lineHeight: 1.6,
            }}
          >
            Intelligence services are ready to connect.
          </p>

          <div className="eyebrow">Platform v1.0.0</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">
              Enterprise command center / December 2026
            </div>

            <h1 className="heading">
              Good morning, Administrator
            </h1>

            <div className="sub">
              Here's what's happening across your organization today.
            </div>
          </div>

          <div
            className="topbar-right"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span className="pill">
              <span className="dot" />
              All systems monitored
            </span>

            <div className="avatar">AD</div>
          </div>
        </header>

        {/* BUSINESS METRICS */}
        <div className="grid">
          {metrics.map(([label, value, detail, Icon]) => (
            <section className="panel" key={label}>
              <div className="metric-top">
                <span>{label}</span>
                <Icon size={17} color="#61e6c2" />
              </div>

              <div className="metric">{value}</div>
              <div className="positive">{detail}</div>
            </section>
          ))}
        </div>

        {/* OPERATIONS */}
        <div className="content-grid">
          <section className="panel">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <h2 className="section-title">
                  Operations activity
                </h2>
                <div className="sub">
                  Illustrative weekly activity · sample data
                </div>
              </div>

              <span className="pill">Last 7 days</span>
            </div>

            <div className="chart-bars">
              {[42, 66, 51, 82, 58, 94, 72].map((height, index) => (
                <div className="bar-wrap" key={index}>
                  <div
                    className="bar"
                    style={{ height: `${height}%` }}
                  />
                  <span className="bar-label">
                    {['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed'][index]}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2 className="section-title">
              Infrastructure status
            </h2>

            {[
              ['API Gateway', 'Operational', ''],
              ['Primary Database', 'Operational', ''],
              ['Redis Cache', 'Operational', ''],
              ['ML Inference Service', 'Operational', ''],
              ['Background Workers', 'Operational', ''],
            ].map(([name, status]) => (
              <div className="status-row" key={name}>
                <span>
                  <i className="dot" />
                  {name}
                </span>

                <span style={{ color: '#61e6c2' }}>
                  {status}
                </span>
              </div>
            ))}
          </section>
        </div>

        {/* AI ANOMALY DETECTION */}
        <section
          className="panel"
          style={{
            marginTop: 18,
            border: '1px solid rgba(97,230,194,0.25)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <BrainCircuit size={24} color="#61e6c2" />

              <div>
                <h2 className="section-title" style={{ margin: 0 }}>
                  AI Anomaly Detection
                </h2>
                <div className="sub">
                  Machine Learning · Isolation Forest
                </div>
              </div>
            </div>

            <span className="pill">
              <span className="dot" />
              ML Engine Connected
            </span>
          </div>

          <form onSubmit={detectAnomaly}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 14,
              }}
            >
              {[
                {
                  label: 'CPU Usage (%)',
                  value: cpu,
                  setter: setCpu,
                  icon: Cpu,
                  min: 0,
                  max: 100,
                },
                {
                  label: 'Memory Usage (%)',
                  value: memory,
                  setter: setMemory,
                  icon: Activity,
                  min: 0,
                  max: 100,
                },
                {
                  label: 'Request Rate',
                  value: requests,
                  setter: setRequests,
                  icon: Network,
                  min: 0,
                },
                {
                  label: 'Error Rate',
                  value: errors,
                  setter: setErrors,
                  icon: AlertTriangle,
                  min: 0,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <label
                    key={item.label}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 9,
                      fontSize: 12,
                      color: '#a7b5c8',
                    }}
                  >
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 7,
                      }}
                    >
                      <Icon size={15} color="#61e6c2" />
                      {item.label}
                    </span>

                    <input
                      className="field"
                      type="number"
                      min={item.min}
                      max={item.max}
                      step="any"
                      required
                      value={item.value}
                      onChange={(event) =>
                        item.setter(event.target.value)
                      }
                    />
                  </label>
                );
              })}
            </div>

            <button
              className="btn"
              type="submit"
              disabled={mlBusy}
              style={{
                marginTop: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 9,
              }}
            >
              {mlBusy ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Analyzing metrics...
                </>
              ) : (
                <>
                  <Search size={16} />
                  Run AI Detection
                </>
              )}
            </button>
          </form>

          {mlError && (
            <div
              role="alert"
              style={{
                marginTop: 16,
                padding: 14,
                borderRadius: 9,
                background: 'rgba(255,90,90,0.10)',
                color: '#ff8585',
                fontSize: 13,
              }}
            >
              <AlertTriangle
                size={16}
                style={{
                  display: 'inline',
                  marginRight: 8,
                  verticalAlign: 'middle',
                }}
              />
              {mlError}
            </div>
          )}

          {mlResult && (
            <div
              style={{
                marginTop: 20,
                padding: 18,
                borderRadius: 12,
                border: '1px solid rgba(97,230,194,0.2)',
                background: 'rgba(20,40,55,0.55)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div className="eyebrow">
                    MACHINE LEARNING RESULT
                  </div>

                  <h3
                    style={{
                      marginTop: 8,
                      fontSize: 23,
                      color: mlResult.is_anomaly
                        ? '#ff8585'
                        : '#61e6c2',
                    }}
                  >
                    {mlResult.is_anomaly
                      ? 'Anomaly Detected'
                      : 'No Anomaly Detected'}
                  </h3>
                </div>

                {mlResult.is_anomaly ? (
                  <AlertTriangle size={34} color="#ff8585" />
                ) : (
                  <CheckCircle2 size={34} color="#61e6c2" />
                )}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: 12,
                  marginTop: 18,
                }}
              >
                <div className="panel">
                  <div className="sub">Anomaly Score</div>
                  <div className="metric">
                    {mlResult.anomaly_score}
                  </div>
                </div>

                <div className="panel">
                  <div className="sub">ML Algorithm</div>
                  <div style={{ marginTop: 12, fontSize: 16 }}>
                    {mlResult.model}
                  </div>
                </div>

                <div className="panel">
                  <div className="sub">ML Service</div>
                  <div
                    style={{
                      marginTop: 12,
                      fontSize: 14,
                      color: '#61e6c2',
                    }}
                  >
                    {mlResult.service}
                  </div>
                </div>
              </div>

              {mlResult.warning && (
                <p
                  className="sub"
                  style={{
                    marginTop: 15,
                    lineHeight: 1.7,
                  }}
                >
                  <AlertTriangle
                    size={14}
                    style={{
                      display: 'inline',
                      marginRight: 7,
                      verticalAlign: 'middle',
                    }}
                  />
                  {mlResult.warning}
                </p>
              )}
            </div>
          )}
        </section>

        {/* INCIDENTS AND AI ASSISTANT */}
        <div className="content-grid" style={{ marginTop: 18 }}>
          <section className="panel">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h2 className="section-title">Recent incidents</h2>
              <span className="pill">Sample records</span>
            </div>

            {[
              ['INC-2048', 'Production API latency elevated', 'Critical', 'critical'],
              ['INC-2047', 'Worker queue backlog detected', 'High', ''],
              ['INC-2046', 'Developer access request', 'Low', 'low'],
            ].map(([id, title, priority, cls]) => (
              <div className="incident" key={id}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                  }}
                >
                  <span style={{ fontSize: 10, color: '#71829a' }}>
                    {id}
                  </span>

                  <span className={`tag ${cls}`}>
                    {priority}
                  </span>
                </div>

                <div style={{ fontSize: 13, marginTop: 7 }}>
                  {title}
                </div>

                <div className="sub" style={{ marginTop: 5 }}>
                  Awaiting triage · Demo data
                </div>
              </div>
            ))}
          </section>

          <section className="panel">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                marginBottom: 14,
              }}
            >
              <BrainCircuit color="#61e6c2" size={19} />

              <div>
                <h2 className="section-title" style={{ margin: 0 }}>
                  ORBIT AI Assistant
                </h2>

                <div className="sub">
                  OpenAI + Gemini gateway
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                gap: 8,
                marginBottom: 9,
              }}
            >
              <select
                className="field"
                value={provider}
                onChange={(event) => setProvider(event.target.value)}
                style={{ width: 125 }}
              >
                <option value="openai">ChatGPT</option>
                <option value="gemini">Gemini</option>
              </select>

              <input
                className="field"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask about operations..."
              />
            </div>

            <button
              className="btn"
              onClick={askAI}
              disabled={busy || !question.trim()}
            >
              {busy ? 'Analyzing...' : 'Ask ORBIT AI'}
            </button>

            <div className="chatbox" style={{ marginTop: 12 }}>
              {answer}
            </div>

            <div className="sub" style={{ marginTop: 8 }}>
              AI output is advisory. Verify operational actions before execution.
            </div>
          </section>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 12,
            marginTop: 18,
            flexWrap: 'wrap',
          }}
        >
          <span className="sub">
            ORBITAL X · Enterprise IT Operations Platform
          </span>

          <span className="sub">
            API status:{' '}
            <span
              style={{
                color:
                  health === 'Operational' ? '#61e6c2' : '#f5bd62',
              }}
            >
              {health}
            </span>
          </span>
        </div>
      </main>
    </div>
  );
}
