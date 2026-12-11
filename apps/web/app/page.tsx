
'use client';

import { useEffect, useState, type FormEvent } from 'react';

import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  CheckCircle2,
  Cloud,
  Cpu,
  Gauge,
  LayoutDashboard,
  LifeBuoy,
  Loader2,
  Network,
  Search,
  Settings,
  ShieldCheck,
  Users,
  Zap,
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

type MonitoringData = {
  success: boolean;
  timestamp: string;
  system: {
    hostname: string;
    platform: string;
    uptimeSeconds: number;
    cpuPercent: number;
    memory: {
      totalBytes: number;
      usedBytes: number;
      freeBytes: number;
      usedPercent: number;
    };
    processMemory: {
      rssBytes: number;
      heapUsedBytes: number;
    };
  };
  services: {
    api: string;
    ml: string;
  };
  collectionDurationMs: number;
};

type HistoryItem = {
  time: string;
  cpu: number;
  memory: number;
};

const navigation = [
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

function formatBytes(bytes: number) {
  return `${(bytes / 1024 ** 3).toFixed(2)} GiB`;
}

function formatUptime(seconds: number) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${days}d ${hours}h ${minutes}m`;
}

function ServiceStatus({
  name,
  status,
}: {
  name: string;
  status?: string;
}) {
  const operational = status === 'operational';
  const degraded = status === 'degraded';

  return (
    <div className="status-row">
      <span>
        <i
          className={`dot ${
            operational ? '' : degraded ? 'warn' : 'bad'
          }`}
        />
        {name}
      </span>

      <span
        className={
          operational
            ? 'service-good'
            : degraded
              ? 'service-warn'
              : 'service-bad'
        }
      >
        {status ?? 'Checking'}
      </span>
    </div>
  );
}

function HistoryChart({
  title,
  values,
  type,
}: {
  title: string;
  values: HistoryItem[];
  type: 'cpu' | 'memory';
}) {
  return (
    <section className="panel">
      <h2 className="section-title">{title}</h2>

      <div className="live-chart">
        {values.map((item, index) => {
          const value = item[type];

          return (
            <div
              className="live-chart-column"
              key={`${item.time}-${index}`}
            >
              <div
                className={`live-chart-bar ${
                  type === 'memory' ? 'memory-chart-bar' : ''
                }`}
                style={{
                  height: `${Math.max(value, 2)}%`,
                }}
                title={`${value}% at ${item.time}`}
              />

              <span>{value}%</span>
            </div>
          );
        })}
      </div>

      <p className="sub">
        Last {values.length} readings · 5-second interval
      </p>
    </section>
  );
}

export default function Home() {
  // API health
  const [health, setHealth] = useState('Checking');

  // Live infrastructure monitoring
  const [monitoring, setMonitoring] =
    useState<MonitoringData | null>(null);

  const [monitoringError, setMonitoringError] = useState('');

  const [apiLatency, setApiLatency] = useState<number | null>(null);

  const [lastUpdated, setLastUpdated] = useState('');

  const [history, setHistory] = useState<HistoryItem[]>([]);

  // AI Assistant
  const [question, setQuestion] = useState(
    'Summarize the current IT operations status.'
  );

  const [answer, setAnswer] = useState(
    'Ask ORBIT AI a question about your operations.'
  );

  const [provider, setProvider] = useState('openai');
  const [busy, setBusy] = useState(false);

  // AI Anomaly Detection
  const [cpu, setCpu] = useState('95');
  const [memory, setMemory] = useState('90');
  const [requests, setRequests] = useState('500');
  const [errors, setErrors] = useState('25');

  const [mlBusy, setMlBusy] = useState(false);
  const [mlError, setMlError] = useState('');

  const [mlResult, setMlResult] =
    useState<AnomalyResult | null>(null);

  // Initial API health check
  useEffect(() => {
    let active = true;

    async function checkHealth() {
      try {
        const response = await fetch(`${API}/health`, {
          cache: 'no-store',
        });

        if (!response.ok) {
          throw new Error('API unavailable');
        }

        const data = await response.json();

        if (active) {
          setHealth(
            data.status === 'ok' ? 'Operational' : 'Check API'
          );
        }
      } catch {
        if (active) {
          setHealth('API offline');
        }
      }
    }

    checkHealth();

    return () => {
      active = false;
    };
  }, []);

  // Live monitoring: refresh every five seconds
  useEffect(() => {
    let active = true;
    let inFlight = false;

    async function loadMonitoring() {
      if (inFlight) return;

      inFlight = true;

      const started = performance.now();

      try {
        const response = await fetch(
          `${API}/monitoring/overview`,
          { cache: 'no-store' }
        );

        const elapsed = Math.round(
          performance.now() - started
        );

        if (!response.ok) {
          throw new Error('Monitoring endpoint unavailable');
        }

        const data: MonitoringData = await response.json();

        if (!active) return;

        setMonitoring(data);
        setMonitoringError('');
        setApiLatency(elapsed);
        setLastUpdated(new Date().toLocaleTimeString());

        setHealth(
          data.services.api === 'operational'
            ? 'Operational'
            : 'API offline'
        );

        setHistory((previous) => [
          ...previous,
          {
            time: new Date().toLocaleTimeString(),
            cpu: data.system.cpuPercent,
            memory: data.system.memory.usedPercent,
          },
        ].slice(-12));

      } catch (error) {
        if (!active) return;

        setMonitoringError(
          error instanceof Error
            ? error.message
            : 'Monitoring request failed'
        );

        setHealth('API offline');
      } finally {
        inFlight = false;
      }
    }

    loadMonitoring();

    const timer = window.setInterval(
      loadMonitoring,
      5000
    );

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  // AI Assistant request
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

  // AI Anomaly Detection request
  async function detectAnomaly(event: FormEvent<HTMLFormElement>) {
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
      setMlError('Enter valid CPU, memory, request and error values.');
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

  const businessMetrics = [
    {
      label: 'Total employees',
      value: '524',
      detail: 'Illustrative data',
      icon: Users,
    },
    {
      label: 'Active projects',
      value: '28',
      detail: 'Illustrative data',
      icon: BriefcaseBusiness,
    },
    {
      label: 'Open incidents',
      value: '07',
      detail: 'Illustrative data',
      icon: LifeBuoy,
    },
    {
      label: 'Infrastructure',
      value: monitoring ? 'Live' : 'Waiting',
      detail: 'Real monitoring',
      icon: Gauge,
    },
  ];

  return (
    <div className="shell">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          ORBITAL <span>X</span>
        </div>

        <div className="eyebrow sidebar-subtitle">
          Enterprise command center
        </div>

        {navigation.map((group) => (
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

        <div className="sidebar-bottom panel">
          <div className="sidebar-ai">
            <Zap size={15} />
            ORBIT AI CORE
          </div>

          <p className="sub">
            Intelligence services are ready to connect.
          </p>

          <div className="eyebrow">Platform v1.0.0</div>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="main">

        {/* HEADER */}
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

          <div className="topbar-right">
            <span className="pill">
              <i
                className={`dot ${
                  monitoring ? '' : 'warn'
                }`}
              />
              {monitoring ? 'Monitoring active' : 'Connecting'}
            </span>

            <div className="avatar">AD</div>
          </div>
        </header>

        {/* BUSINESS METRICS */}
        <div className="grid">
          {businessMetrics.map((item) => {
            const Icon = item.icon;

            return (
              <section className="panel" key={item.label}>
                <div className="metric-top">
                  <span>{item.label}</span>
                  <Icon size={17} color="#61e6c2" />
                </div>

                <div className="metric">{item.value}</div>
                <div className="positive">{item.detail}</div>
              </section>
            );
          })}
        </div>

        {/* LIVE INFRASTRUCTURE MONITORING */}
        <section className="monitoring-section">

          <div className="monitoring-heading">
            <div>
              <h2 className="section-title">
                Live Infrastructure Monitoring
              </h2>

              <p className="sub">
                Real system telemetry · Automatic refresh every 5 seconds
              </p>
            </div>

            <span className="pill">
              {monitoringError
                ? 'Connection issue'
                : monitoring
                  ? 'Live monitoring'
                  : 'Connecting...'}
            </span>
          </div>

          {monitoringError && (
            <div className="monitor-error">
              <AlertTriangle size={16} />
              {monitoringError}
            </div>
          )}

          {/* LIVE METRIC CARDS */}
          <div className="monitor-grid">

            <section className="panel monitor-card">
              <div className="metric-top">
                CPU Usage
                <Cpu size={18} color="#61e6c2" />
              </div>

              <div className="metric">
                {monitoring
                  ? `${monitoring.system.cpuPercent}%`
                  : '--'}
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${monitoring?.system.cpuPercent ?? 0}%`,
                  }}
                />
              </div>

              <p className="sub">
                Host processor utilization
              </p>
            </section>

            <section className="panel monitor-card">
              <div className="metric-top">
                Memory Usage
                <Activity size={18} color="#61e6c2" />
              </div>

              <div className="metric">
                {monitoring
                  ? `${monitoring.system.memory.usedPercent}%`
                  : '--'}
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill memory-fill"
                  style={{
                    width: `${monitoring?.system.memory.usedPercent ?? 0}%`,
                  }}
                />
              </div>

              <p className="sub">
                {monitoring
                  ? `${formatBytes(monitoring.system.memory.usedBytes)} used`
                  : 'Waiting for system data'}
              </p>
            </section>

            <section className="panel monitor-card">
              <div className="metric-top">
                API Response Time
                <Gauge size={18} color="#61e6c2" />
              </div>

              <div className="metric">
                {apiLatency !== null
                  ? `${apiLatency} ms`
                  : '--'}
              </div>

              <p className="sub">
                Browser-to-monitoring API round-trip time
              </p>
            </section>

            <section className="panel monitor-card">
              <div className="metric-top">
                System Uptime
                <Activity size={18} color="#61e6c2" />
              </div>

              <div className="metric uptime-value">
                {monitoring
                  ? formatUptime(monitoring.system.uptimeSeconds)
                  : '--'}
              </div>

              <p className="sub">
                Operating system uptime
              </p>
            </section>
          </div>

          {/* LIVE HISTORY CHARTS */}
          <div className="content-grid live-chart-grid">
            <HistoryChart
              title="CPU Usage History"
              values={history}
              type="cpu"
            />

            <HistoryChart
              title="Memory Usage History"
              values={history}
              type="memory"
            />
          </div>

          {/* SERVICE HEALTH */}
          <section className="panel service-monitor">
            <div className="monitoring-heading">
              <div>
                <h2 className="section-title">
                  Service Health
                </h2>

                <p className="sub">
                  Connected service availability
                </p>
              </div>

              <Activity size={19} color="#61e6c2" />
            </div>

            <ServiceStatus
              name="NestJS API Gateway"
              status={monitoring?.services.api}
            />

            <ServiceStatus
              name="FastAPI ML Service"
              status={monitoring?.services.ml}
            />

            <div className="monitor-footer">
              <span>
                Last updated: {lastUpdated || 'Waiting...'}
              </span>

              <span>
                Collection duration: {
                  monitoring
                    ? `${monitoring.collectionDurationMs} ms`
                    : '--'
                }
              </span>
            </div>

            {monitoring && (
              <div className="system-information">
                <span>Host: {monitoring.system.hostname}</span>
                <span>Platform: {monitoring.system.platform}</span>
                <span>
                  RAM total: {formatBytes(
                    monitoring.system.memory.totalBytes
                  )}
                </span>
              </div>
            )}
          </section>
        </section>

        {/* OPERATIONS ACTIVITY */}
        <div className="content-grid">
          <section className="panel">
            <div className="section-heading">
              <div>
                <h2 className="section-title">
                  Operations Activity
                </h2>

                <p className="sub">
                  Illustrative weekly activity · sample data
                </p>
              </div>

              <span className="pill">Last 7 days</span>
            </div>

            <div className="chart-bars">
              {[42, 66, 51, 82, 58, 94, 72].map(
                (height, index) => (
                  <div className="bar-wrap" key={index}>
                    <div
                      className="bar"
                      style={{ height: `${height}%` }}
                    />

                    <span className="bar-label">
                      {[
                        'Thu',
                        'Fri',
                        'Sat',
                        'Sun',
                        'Mon',
                        'Tue',
                        'Wed',
                      ][index]}
                    </span>
                  </div>
                )
              )}
            </div>
          </section>

          <section className="panel">
            <h2 className="section-title">
              Infrastructure Services
            </h2>

            <ServiceStatus
              name="NestJS API"
              status={monitoring?.services.api}
            />

            <ServiceStatus
              name="FastAPI ML"
              status={monitoring?.services.ml}
            />

            <ServiceStatus
              name="Database"
              status="not-connected"
            />

            <ServiceStatus
              name="Redis Cache"
              status="not-connected"
            />

            <ServiceStatus
              name="Background Workers"
              status="not-connected"
            />
          </section>
        </div>

        {/* AI ANOMALY DETECTION */}
        <section className="panel anomaly-section">

          <div className="monitoring-heading">
            <div className="ai-title">
              <BrainCircuit size={23} color="#61e6c2" />

              <div>
                <h2 className="section-title">
                  AI Anomaly Detection
                </h2>

                <p className="sub">
                  Machine Learning · Isolation Forest
                </p>
              </div>
            </div>

            <span className="pill">
              ML Engine Connected
            </span>
          </div>

          <form onSubmit={detectAnomaly}>
            <div className="anomaly-grid">

              {[
                {
                  label: 'CPU Usage (%)',
                  value: cpu,
                  setter: setCpu,
                  min: 0,
                  max: 100,
                },
                {
                  label: 'Memory Usage (%)',
                  value: memory,
                  setter: setMemory,
                  min: 0,
                  max: 100,
                },
                {
                  label: 'Request Rate',
                  value: requests,
                  setter: setRequests,
                  min: 0,
                },
                {
                  label: 'Error Rate',
                  value: errors,
                  setter: setErrors,
                  min: 0,
                },
              ].map((item) => (
                <label className="anomaly-field" key={item.label}>
                  {item.label}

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
              ))}
            </div>

            <button
              className="btn"
              type="submit"
              disabled={mlBusy}
            >
              {mlBusy ? (
                <>
                  <Loader2 size={16} className="spin" />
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
            <div className="monitor-error">
              <AlertTriangle size={16} />
              {mlError}
            </div>
          )}

          {mlResult && (
            <div className="anomaly-result">
              <div className="result-heading">
                <div>
                  <div className="eyebrow">
                    MACHINE LEARNING RESULT
                  </div>

                  <h3
                    className={
                      mlResult.is_anomaly
                        ? 'result-danger'
                        : 'result-success'
                    }
                  >
                    {mlResult.is_anomaly
                      ? 'Anomaly Detected'
                      : 'No Anomaly Detected'}
                  </h3>
                </div>

                {mlResult.is_anomaly ? (
                  <AlertTriangle size={32} color="#ff8585" />
                ) : (
                  <CheckCircle2 size={32} color="#61e6c2" />
                )}
              </div>

              <div className="result-grid">
                <div className="panel">
                  <p className="sub">Anomaly Score</p>
                  <div className="metric">
                    {mlResult.anomaly_score}
                  </div>
                </div>

                <div className="panel">
                  <p className="sub">ML Algorithm</p>
                  <div className="result-value">
                    {mlResult.model}
                  </div>
                </div>

                <div className="panel">
                  <p className="sub">ML Service</p>
                  <div className="result-value">
                    {mlResult.service}
                  </div>
                </div>
              </div>

              {mlResult.warning && (
                <p className="sub warning-text">
                  <AlertTriangle size={14} />
                  {mlResult.warning}
                </p>
              )}
            </div>
          )}
        </section>

        {/* INCIDENTS AND AI ASSISTANT */}
        <div className="content-grid bottom-grid">

          <section className="panel">
            <div className="section-heading">
              <h2 className="section-title">
                Recent Incidents
              </h2>

              <span className="pill">Sample records</span>
            </div>

            {[
              [
                'INC-2048',
                'Production API latency elevated',
                'Critical',
                'critical',
              ],
              [
                'INC-2047',
                'Worker queue backlog detected',
                'High',
                '',
              ],
              [
                'INC-2046',
                'Developer access request',
                'Low',
                'low',
              ],
            ].map(([id, title, priority, cls]) => (
              <div className="incident" key={id}>
                <div className="incident-heading">
                  <span>{id}</span>
                  <span className={`tag ${cls}`}>
                    {priority}
                  </span>
                </div>

                <p>{title}</p>

                <div className="sub">
                  Awaiting triage · Demo data
                </div>
              </div>
            ))}
          </section>

          {/* AI ASSISTANT */}
          <section className="panel">
            <div className="ai-title">
              <BrainCircuit size={21} color="#61e6c2" />

              <div>
                <h2 className="section-title">
                  ORBIT AI Assistant
                </h2>

                <p className="sub">
                  OpenAI + Gemini gateway
                </p>
              </div>
            </div>

            <div className="ai-controls">
              <select
                className="field provider-select"
                value={provider}
                onChange={(event) =>
                  setProvider(event.target.value)
                }
              >
                <option value="openai">ChatGPT</option>
                <option value="gemini">Gemini</option>
              </select>

              <input
                className="field"
                value={question}
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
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

            <div className="chatbox">
              {answer}
            </div>

            <p className="sub ai-disclaimer">
              AI output is advisory. Verify operational actions before execution.
            </p>
          </section>
        </div>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <span>
            ORBITAL X · Enterprise IT Operations Platform
          </span>

          <span>
            API status:{' '}
            <strong
              className={
                health === 'Operational'
                  ? 'service-good'
                  : 'service-warn'
              }
            >
              {health}
            </strong>
          </span>
        </footer>
      </main>
    </div>
  );
}
