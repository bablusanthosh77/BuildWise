import { useEffect, useRef, useState } from 'react';
import { checkBackendHealth, sendChatMessage } from '../../services/chatApi';
import {
  calculateCostEstimate,
  formatCurrency,
  formatNumber,
} from '../../utils/calculations';
import { AiSparkIcon } from '../Icons';
import ProjectSelectorBar from '../ProjectSelectorBar';

const SUGGESTED_PROMPTS = [
  'Explain construction cost estimation.',
  'Calculate material requirements.',
  'Analyze my project',
  'Is my project within budget?',
];

function buildProjectContext(project) {
  if (!project) return null;
  const estimate = calculateCostEstimate(project);
  return {
    id: project.id,
    name: project.name,
    buildingType: project.buildingType,
    location: project.location,
    area: project.area,
    floors: project.floors,
    budget: project.budget,
    applicableBaseRatePerSqFt: estimate.applicableBaseRatePerSqFt,
    baseConstructionCost: estimate.baseConstructionCost,
    additionalExpensesTotal: estimate.additionalExpensesTotal,
    contingencyAllowance: estimate.contingencyAllowance,
    estimatedTotalCost: estimate.estimatedTotalCost,
    budgetStatus: estimate.budgetComparison.label,
    budgetDifference: estimate.budgetComparison.difference,
    budgetDifferenceLabel: estimate.budgetComparison.differenceLabel,
    progress: project.progress,
    status: project.status,
  };
}

export default function AiAssistantView({ projects, selectedProject, onSelectProject }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [backendStatus, setBackendStatus] = useState({
    checked: false,
    reachable: false,
    groq_configured: false,
    model: null,
  });

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const messageIdRef = useRef(0);

  useEffect(() => {
    let active = true;
    checkBackendHealth().then((status) => {
      if (active) {
        setBackendStatus({ checked: true, ...status });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const estimate = selectedProject ? calculateCostEstimate(selectedProject) : null;

  const handleSend = async (overrideText) => {
    const text = (typeof overrideText === 'string' ? overrideText : inputValue).trim();
    if (!text || isLoading) return;

    const historyPayload = messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    messageIdRef.current += 1;
    const userMsg = {
      id: `user-${messageIdRef.current}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (typeof overrideText !== 'string') {
      setInputValue('');
    }
    setErrorMessage('');
    setIsLoading(true);

    try {
      const result = await sendChatMessage({
        message: text,
        history: historyPayload,
        projectContext: buildProjectContext(selectedProject),
      });

      messageIdRef.current += 1;
      const aiMsg = {
        id: `ai-${messageIdRef.current}`,
        role: 'assistant',
        content: result.reply,
        model: result.model,
        timestamp: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setBackendStatus((prev) => ({
        ...prev,
        checked: true,
        reachable: true,
        groq_configured: true,
        model: result.model || prev.model,
      }));
    } catch (err) {
      setErrorMessage(err?.message || 'Failed to get a response from the AI assistant.');
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setErrorMessage('');
    setInputValue('');
    inputRef.current?.focus();
  };

  const renderStatusPill = () => {
    if (!backendStatus.checked) {
      return (
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
          Checking Groq API...
        </span>
      );
    }
    if (!backendStatus.reachable) {
      return (
        <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
          Backend Offline
        </span>
      );
    }
    if (!backendStatus.groq_configured) {
      return (
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
          GROQ_API_KEY Needed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Groq LLM Ready
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {selectedProject && (
        <ProjectSelectorBar
          projects={projects}
          selectedProject={selectedProject}
          onSelectProject={onSelectProject}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main Conversational Chat Panel */}
        <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-2">
          {/* Chat Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0b1e3b] text-amber-400">
                <AiSparkIcon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0b1e3b]">
                  BuildWise Generative AI Assistant
                </h3>
                <p className="text-xs text-slate-500">
                  Conversational Groq LLM for general Q&amp;A and Indian construction planning
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {renderStatusPill()}
              <button
                type="button"
                onClick={handleNewChat}
                disabled={isLoading || (messages.length === 0 && !errorMessage)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0b1e3b] transition hover:border-[#0b1e3b] hover:bg-[#f2f6fc] disabled:cursor-not-allowed disabled:opacity-50"
              >
                New Chat
              </button>
            </div>
          </div>

          {/* Scrollable Conversation Area */}
          <div
            className="h-[430px] space-y-4 overflow-y-auto bg-slate-50/70 p-4 sm:h-[470px] sm:p-5"
            aria-live="polite"
          >
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0b1e3b] text-amber-400 shadow-sm">
                  <AiSparkIcon className="h-6 w-6" />
                </div>
                <h4 className="mt-4 text-base font-bold text-[#0b1e3b]">
                  Ask anything — general questions or project planning
                </h4>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                  Try greetings, math, coding, general knowledge, or ask about{' '}
                  {selectedProject ? (
                    <span className="font-semibold text-[#0b1e3b]">{selectedProject.name}</span>
                  ) : (
                    'your construction plan'
                  )}
                  . Conversation context is preserved during this session.
                </p>

                <div className="mt-5 flex max-w-lg flex-wrap justify-center gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSend(prompt)}
                      disabled={isLoading}
                      className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0b1e3b] shadow-2xs transition hover:border-[#0b1e3b] hover:bg-[#f2f6fc] disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs sm:max-w-[78%] ${
                          isUser
                            ? 'rounded-br-sm bg-[#0b1e3b] text-white'
                            : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-wider">
                          <span className={isUser ? 'text-amber-300' : 'text-[#0b1e3b]'}>
                            {isUser ? 'You' : 'BuildWise AI'}
                          </span>
                          <span className={isUser ? 'text-sky-200/75' : 'text-slate-400'}>
                            {msg.timestamp}
                          </span>
                        </div>
                        <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                      </div>
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-xs">
                      <div className="mb-1 text-[10px] font-semibold tracking-wider text-[#0b1e3b] uppercase">
                        BuildWise AI
                      </div>
                      <div className="flex items-center gap-1.5 py-1">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#0b1e3b] [animation-delay:-0.3s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-amber-500 [animation-delay:-0.15s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#0b1e3b]" />
                        <span className="ml-2 text-xs text-slate-500">Thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompts Strip (visible during active chats) */}
          {messages.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-white px-4 py-2.5">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  disabled={isLoading}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-[#0b1e3b] transition hover:border-[#0b1e3b] hover:bg-[#f2f6fc] disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          {/* Error Banner */}
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 border-t border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
            >
              <div>
                <strong className="font-semibold">AI Request Error: </strong>
                <span>{errorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage('')}
                className="shrink-0 font-semibold text-rose-700 underline hover:text-rose-900"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="border-t border-slate-200 bg-white p-3.5 sm:p-4"
          >
            <div className="flex items-end gap-2.5">
              <textarea
                ref={inputRef}
                rows={2}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message... (Enter to send, Shift + Enter for new line)"
                disabled={isLoading}
                className="max-h-36 min-h-[46px] flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b1e3b] focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="inline-flex h-[46px] shrink-0 items-center justify-center rounded-xl bg-[#0b1e3b] px-5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1a3b6e] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? 'Sending...' : 'Send'}
              </button>
            </div>
          </form>
        </section>

        {/* Active Context Snapshot Sidebar */}
        <aside className="blueprint-grid flex flex-col justify-between rounded-2xl bg-[#0b1e3b] p-6 text-white shadow-md">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
              Project Context Aware
            </span>

            <h3 className="mt-4 text-base font-bold text-white">Active Context Snapshot</h3>
            <p className="mt-1 text-xs text-sky-200/80">
              Sent automatically to the Groq backend so project-specific questions use your live
              BuildWise figures.
            </p>

            {selectedProject && estimate ? (
              <dl className="mt-5 space-y-3 border-t border-white/15 pt-4 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-sky-200/80">Project</dt>
                  <dd className="text-right font-semibold text-white">{selectedProject.name}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-sky-200/80">Type</dt>
                  <dd className="text-right font-semibold text-white">
                    {selectedProject.buildingType}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-sky-200/80">Location</dt>
                  <dd className="text-right font-semibold text-white">
                    {selectedProject.location}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-sky-200/80">Area</dt>
                  <dd className="font-semibold text-white">
                    {formatNumber(selectedProject.area)} sq. ft.
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-sky-200/80">Floors</dt>
                  <dd className="font-semibold text-white">{selectedProject.floors}</dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-white/10 pt-3">
                  <dt className="text-sky-200/80">Base Cost</dt>
                  <dd className="font-semibold text-white">
                    {formatCurrency(estimate.baseConstructionCost)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-sky-200/80">Est. Total Cost</dt>
                  <dd className="font-bold text-amber-300">
                    {formatCurrency(estimate.estimatedTotalCost)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-sky-200/80">Available Budget</dt>
                  <dd className="font-semibold text-white">
                    {formatCurrency(selectedProject.budget)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-sky-200/80">Budget Status</dt>
                  <dd className="font-semibold text-emerald-300">
                    {estimate.budgetComparison.label}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-xs text-sky-200/80">
                No project selected. General conversation works normally.
              </p>
            )}
          </div>

          <div className="mt-6 rounded-xl border border-white/15 bg-white/10 p-3.5 text-[11px] leading-relaxed text-sky-100/90">
            Model:{' '}
            <span className="font-semibold text-amber-300">
              {backendStatus.model || 'openai/gpt-oss-120b'}
            </span>
            <br />
            Unrelated questions (greetings, math, coding) are answered directly without forcing
            construction context.
          </div>
        </aside>
      </div>
    </div>
  );
}
