import { RECOMMENDED_FOLDERS } from '../constants/folders';
import type {
  ActiveProblemContext,
  Difficulty,
  ProblemGuideResponse,
  ProgressiveHintsResponse,
} from '../types';

const WIDGET_HOST_ID = 'codesync-ai-floating-host';

let currentSlug = '';
let currentContext: ActiveProblemContext | null = null;
let currentGuide: ProblemGuideResponse | null = null;
let currentHints: ProgressiveHintsResponse | null = null;
let unlockedHintLevel = 0;
let activeWidgetTab: 'sync' | 'guide' | 'hints' = 'sync';
let guideLoading = false;
let guideError = '';
let hintsLoading = false;
let hintsError = '';
let showHints = false;
let isConnected = false;
let selectedRepo = '';
let isModalOpen = false;
let isMinimized = false;
let statusNotice = '';

function getProblemSlug(): string {
  const match = window.location.pathname.match(/^\/problems\/([^/]+)/);
  return match ? match[1] : '';
}

function extractTitleFromDom(slug: string): string {
  const titleEl =
    document.querySelector('[data-cy="question-title"]') ||
    document.querySelector('div.text-title-large a') ||
    document.querySelector('a[href^="/problems/"]');
  const text = titleEl?.textContent?.trim();
  if (text) {
    return text.replace(/^\d+\.\s*/, '').trim();
  }
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function extractDifficultyFromDom(): Difficulty | undefined {
  if (currentContext?.titleSlug === currentSlug && currentContext?.difficulty) {
    return currentContext.difficulty;
  }
  const targeted = document.querySelectorAll(
    '[class*="difficulty"], [data-difficulty], div.text-difficulty-easy, div.text-difficulty-medium, div.text-difficulty-hard'
  );
  for (const el of Array.from(targeted)) {
    const txt = el.textContent?.trim();
    if (txt === 'Easy' || txt === 'Medium' || txt === 'Hard') {
      return txt;
    }
  }
  const candidates = Array.from(document.querySelectorAll('div, span')).slice(0, 60);
  for (const el of candidates) {
    const txt = el.textContent?.trim();
    if (txt === 'Easy' || txt === 'Medium' || txt === 'Hard') {
      return txt;
    }
  }
  return undefined;
}

function extractLanguageFromDom(): string {
  const langBtn =
    document.querySelector('button[id^="headlessui-listbox-button"]') ||
    document.querySelector('[data-cy="lang-select"]');
  const raw = langBtn?.textContent?.trim();
  if (raw && raw.length < 25) return raw;
  return 'python3';
}

function extractCodeFromDomFallback(): string {
  const lines = Array.from(document.querySelectorAll('.monaco-editor .view-line'));
  if (lines.length > 0) {
    return lines
      .map((line) => (line.textContent ?? '').replace(/\u00a0/g, ' '))
      .join('\n');
  }
  return '';
}

function requestEditorStateFromBridge(): Promise<{ code: string; language: string }> {
  return new Promise((resolve) => {
    const requestId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const timeout = window.setTimeout(() => {
      window.removeEventListener('message', onMsg);
      resolve({
        code: extractCodeFromDomFallback(),
        language: extractLanguageFromDom(),
      });
    }, 350);

    function onMsg(event: MessageEvent) {
      if (event.source !== window) return;
      const d = event.data as {
        source?: string;
        type?: string;
        requestId?: string;
        code?: string;
        language?: string;
      };
      if (d?.source === 'codesync-bridge' && d.type === 'EDITOR_STATE' && d.requestId === requestId) {
        window.clearTimeout(timeout);
        window.removeEventListener('message', onMsg);
        resolve({
          code: d.code || extractCodeFromDomFallback(),
          language: d.language || extractLanguageFromDom(),
        });
      }
    }

    window.addEventListener('message', onMsg);
    window.postMessage(
      { source: 'codesync-content', type: 'REQUEST_EDITOR_STATE', requestId },
      window.location.origin
    );
  });
}

function getOrCreateShadowRoot(): ShadowRoot {
  let host = document.getElementById(WIDGET_HOST_ID);
  if (!host) {
    host = document.createElement('div');
    host.id = WIDGET_HOST_ID;
    host.style.position = 'fixed';
    host.style.bottom = '20px';
    host.style.right = '20px';
    host.style.zIndex = '2147483640';
    document.body.appendChild(host);
  }
  return host.shadowRoot || host.attachShadow({ mode: 'open' });
}

async function loadProblemGuide(force = false): Promise<void> {
  const slug = getProblemSlug();
  if (!slug) return;
  if (!force && currentGuide && currentGuide.titleSlug === slug) return;

  guideLoading = true;
  guideError = '';
  renderWidget();

  try {
    const resp = (await chrome.runtime.sendMessage({
      type: 'EXPLAIN_PROBLEM',
      payload: { titleSlug: slug },
    })) as { ok: boolean; error?: string; guide?: ProblemGuideResponse };

    if (!resp?.ok || !resp.guide) {
      throw new Error(resp?.error || 'Could not load problem guide.');
    }
    currentGuide = resp.guide;
  } catch (err) {
    guideError =
      err instanceof Error
        ? err.message
        : 'Unable to reach CodeSync AI server to explain this problem.';
  } finally {
    guideLoading = false;
    renderWidget();
  }
}

async function loadProgressiveHints(force = false): Promise<void> {
  const slug = getProblemSlug();
  if (!slug) return;
  if (!force && currentHints && currentHints.titleSlug === slug) return;

  hintsLoading = true;
  hintsError = '';
  renderWidget();

  try {
    const resp = (await chrome.runtime.sendMessage({
      type: 'GET_PROGRESSIVE_HINTS',
      payload: { titleSlug: slug },
    })) as { ok: boolean; error?: string; hints?: ProgressiveHintsResponse };

    if (!resp?.ok || !resp.hints) {
      throw new Error(resp?.error || 'Could not load progressive hints.');
    }
    currentHints = resp.hints;
  } catch (err) {
    hintsError =
      err instanceof Error
        ? err.message
        : 'Unable to reach CodeSync AI server for progressive hints.';
  } finally {
    hintsLoading = false;
    renderWidget();
  }
}

function renderHintsTabHtml(): string {
  if (hintsLoading) {
    return `<div class="guide-empty">Building 6-level progressive hint ladder...</div>`;
  }
  if (hintsError) {
    return `
      <div class="notice err">${escapeHtml(hintsError)}</div>
      <button class="btn-secondary" id="cs-retry-hints">Retry Hints</button>
    `;
  }
  if (!currentHints) {
    return `
      <div class="guide-empty">
        Unlock progressive hints step-by-step (1: Understand → 2: Concept → 3: Pattern → 4: Approach → 5: Pseudocode → 6: Full Walkthrough).
      </div>
      <button class="btn-primary" id="cs-load-hints">Start Progressive Hints</button>
    `;
  }

  const visibleHints = currentHints.hints.slice(0, unlockedHintLevel);
  const nextLevel = unlockedHintLevel + 1;
  const nextHint = currentHints.hints[unlockedHintLevel];

  return `
    <div class="guide-scroll">
      <div class="meta">
        <span class="chip">Unlocked: ${unlockedHintLevel} / 6</span>
        <span class="chip">${currentHints.source === 'gemini' ? 'Gemini AI' : 'Hint Engine'}</span>
      </div>
      ${
        visibleHints.length === 0
          ? `<div class="guide-empty">Try thinking about the constraints first, then unlock Hint 1 when ready.</div>`
          : visibleHints
              .map(
                (h) => `
              <div class="approach-card">
                <div class="sec-title">${escapeHtml(h.label)}: ${escapeHtml(h.title)}</div>
                ${
                  h.isCode
                    ? `<pre style="margin:6px 0 0;white-space:pre-wrap;font-size:11px;color:#cbd5e1;background:#0a0e18;padding:8px;border-radius:8px;border:1px solid #1e2639;">${escapeHtml(h.content)}</pre>`
                    : `<div class="sec-text" style="margin-top:4px;">${escapeHtml(h.content)}</div>`
                }
              </div>
            `
              )
              .join('')
      }
      ${
        nextHint
          ? `<button class="btn-primary" id="cs-unlock-next-hint">
              Unlock ${escapeHtml(nextHint.label)}: ${escapeHtml(nextHint.title)} (${nextLevel}/6)
            </button>`
          : `<div class="notice ok">All 6 hint levels unlocked for this problem.</div>`
      }
    </div>
  `;
}

function renderGuideTabHtml(): string {
  if (guideLoading) {
    return `<div class="guide-empty">Analyzing problem statement, constraints, and DSA approach...</div>`;
  }
  if (guideError) {
    return `
      <div class="notice err">${escapeHtml(guideError)}</div>
      <button class="btn-secondary" id="cs-retry-guide">Retry Explanation</button>
    `;
  }
  if (!currentGuide) {
    return `
      <div class="guide-empty">
        Get a plain-English breakdown of this problem, core intuition, step-by-step approaches, complexity, and edge cases.
      </div>
      <button class="btn-primary" id="cs-load-guide">Explain Problem &amp; Approach</button>
    `;
  }

  const g = currentGuide;
  return `
    <div class="guide-scroll">
      <div class="meta">
        <span class="chip">${g.source === 'gemini' ? 'Gemini AI' : 'Pattern & Hint Analyzer'}</span>
        ${g.topicTags.slice(0, 3).map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join('')}
      </div>

      <div class="section">
        <div class="sec-title">Problem Explanation</div>
        <div class="sec-text">${escapeHtml(g.problemSummary)}</div>
      </div>

      ${
        g.constraints.length > 0
          ? `
        <div class="section">
          <div class="sec-title">Key Constraints</div>
          <ul class="sec-list">
            ${g.constraints.slice(0, 4).map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>
        </div>
      `
          : ''
      }

      <div class="section intuition-box">
        <div class="sec-title">Core Intuition</div>
        <div class="sec-text">${escapeHtml(g.intuition)}</div>
      </div>

      <div class="section">
        <div class="sec-title">Recommended Approach</div>
        ${g.approaches
          .map(
            (ap) => `
          <div class="approach-card">
            <div class="approach-head">
              <span class="approach-name">${escapeHtml(ap.name)}</span>
            </div>
            <div class="meta" style="margin:4px 0 6px;">
              <span class="chip">Time: ${escapeHtml(ap.timeComplexity)}</span>
              <span class="chip">Space: ${escapeHtml(ap.spaceComplexity)}</span>
            </div>
            <ol class="sec-steps">
              ${ap.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
            </ol>
          </div>
        `
          )
          .join('')}
      </div>

      ${
        g.edgeCases.length > 0
          ? `
        <div class="section">
          <div class="sec-title">Edge Cases to Watch</div>
          <ul class="sec-list">
            ${g.edgeCases.map((ec) => `<li>${escapeHtml(ec)}</li>`).join('')}
          </ul>
        </div>
      `
          : ''
      }

      ${
        g.hints.length > 0
          ? `
        <div class="section">
          <button class="btn-secondary" id="cs-toggle-hints" style="width:100%;">
            ${showHints ? `Hide Official Hints (${g.hints.length})` : `Show Official Hints (${g.hints.length})`}
          </button>
          ${
            showHints
              ? `<ul class="sec-list" style="margin-top:6px;">${g.hints
                  .map((h) => `<li>${escapeHtml(h)}</li>`)
                  .join('')}</ul>`
              : ''
          }
        </div>
      `
          : ''
      }
    </div>
  `;
}

function renderWidget(): void {
  const slug = getProblemSlug();
  if (!slug) return;
  const shadow = getOrCreateShadowRoot();

  const state = currentContext?.syncState ?? 'idle';
  const badgeColor =
    state === 'synced'
      ? '#10b981'
      : state === 'ready'
      ? '#22d3ee'
      : state === 'uploading' || state === 'checking'
      ? '#f59e0b'
      : state === 'error'
      ? '#f43f5e'
      : '#6366f1';

  const statusText =
    state === 'synced'
      ? 'Synced to GitHub'
      : state === 'ready'
      ? 'Accepted • Ready to Upload'
      : state === 'uploading'
      ? 'Uploading to GitHub...'
      : state === 'checking'
      ? 'Checking GitHub...'
      : state === 'error'
      ? 'Sync Attention Needed'
      : currentContext?.accepted
      ? 'Accepted'
      : 'CodeSync AI Active';

  if (isMinimized) {
    shadow.innerHTML = `
      <style>
        .pill {
          display: flex; align-items: center; gap: 8px;
          background: rgba(17, 21, 32, 0.96); color: #f1f5f9;
          border: 1px solid rgba(99, 102, 241, 0.45);
          border-radius: 9999px; padding: 8px 14px;
          font-family: Inter, system-ui, sans-serif; font-size: 12px; font-weight: 600;
          box-shadow: 0 10px 30px rgba(0,0,0,0.45); cursor: pointer;
        }
        .dot { width: 8px; height: 8px; border-radius: 9999px; background: ${badgeColor}; }
      </style>
      <button class="pill" id="cs-expand">
        <span class="dot"></span>
        <span>CodeSync AI</span>
      </button>
    `;
    shadow.getElementById('cs-expand')?.addEventListener('click', () => {
      isMinimized = false;
      renderWidget();
    });
    return;
  }

  const folderOptions = RECOMMENDED_FOLDERS.map((f) => `LeetCode/${f}`);
  const activeFolder = currentContext?.suggestedFolder || 'LeetCode/General';
  if (!folderOptions.includes(activeFolder)) {
    folderOptions.unshift(activeFolder);
  }

  const cardWidth = activeWidgetTab === 'sync' ? '330px' : '390px';

  shadow.innerHTML = `
    <style>
      * { box-sizing: border-box; font-family: Inter, system-ui, -apple-system, sans-serif; }
      .card {
        width: ${cardWidth}; background: rgba(15, 19, 30, 0.97); color: #e2e8f0;
        border: 1px solid #263047; border-radius: 14px;
        box-shadow: 0 18px 45px rgba(0, 0, 0, 0.55); overflow: hidden;
        transition: width 150ms ease;
      }
      .header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 10px 14px; background: #131928; border-bottom: 1px solid #222b40;
      }
      .brand { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 700; color: #f8fafc; }
      .dot { width: 8px; height: 8px; border-radius: 9999px; background: ${badgeColor}; box-shadow: 0 0 8px ${badgeColor}; }
      .icon-btn {
        background: transparent; border: none; color: #94a3b8; cursor: pointer;
        font-size: 14px; padding: 2px 6px; border-radius: 6px;
      }
      .icon-btn:hover { background: #1e293b; color: #fff; }
      .tabs {
        display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4px;
        padding: 6px 14px; background: #0f1422; border-bottom: 1px solid #1e2639;
      }
      .tab-btn {
        background: transparent; border: 1px solid transparent; color: #94a3b8;
        border-radius: 8px; padding: 5px 8px; font-size: 11px; font-weight: 600; cursor: pointer;
      }
      .tab-btn.active {
        background: rgba(99, 102, 241, 0.18); border-color: rgba(99, 102, 241, 0.45); color: #e0e7ff;
      }
      .body { padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }
      .title { font-size: 13px; font-weight: 600; color: #f8fafc; line-height: 1.3; }
      .meta { display: flex; flex-wrap: wrap; gap: 6px; font-size: 11px; color: #94a3b8; }
      .chip {
        background: #1a2234; border: 1px solid #2a354d; border-radius: 6px;
        padding: 2px 7px; font-size: 11px; color: #cbd5e1;
      }
      .status-row {
        display: flex; align-items: center; justify-content: space-between;
        padding: 7px 10px; border-radius: 9px; background: #111726; border: 1px solid #222c42;
        font-size: 12px; font-weight: 500;
      }
      .actions { display: flex; gap: 8px; }
      .btn-primary {
        flex: 1; background: linear-gradient(135deg, #6366f1, #4f46e5); color: #fff;
        border: none; border-radius: 8px; padding: 8px 10px; font-size: 12px; font-weight: 600;
        cursor: pointer;
      }
      .btn-primary:hover { filter: brightness(1.08); }
      .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; }
      .btn-secondary {
        background: #1b2336; color: #cbd5e1; border: 1px solid #2c3852;
        border-radius: 8px; padding: 8px 10px; font-size: 12px; font-weight: 600; cursor: pointer;
      }
      .btn-secondary:hover { background: #232d45; color: #fff; }
      .notice { font-size: 11px; color: #94a3b8; line-height: 1.4; }
      .notice.err { color: #fda4af; }
      .notice.ok { color: #6ee7b7; }
      .form { display: flex; flex-direction: column; gap: 8px; padding-top: 6px; border-top: 1px solid #222b40; }
      label { font-size: 11px; color: #94a3b8; display: flex; flex-direction: column; gap: 3px; }
      input, select {
        background: #0d121d; color: #f1f5f9; border: 1px solid #2a354d;
        border-radius: 7px; padding: 6px 8px; font-size: 12px; outline: none;
      }
      a { color: #38bdf8; text-decoration: none; }
      a:hover { text-decoration: underline; }
      .guide-scroll {
        max-height: 360px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px;
        padding-right: 4px;
      }
      .guide-empty { font-size: 12px; color: #94a3b8; line-height: 1.45; padding: 6px 0; }
      .section { display: flex; flex-direction: column; gap: 4px; }
      .sec-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; color: #38bdf8; }
      .sec-text { font-size: 12px; color: #e2e8f0; line-height: 1.5; white-space: pre-line; }
      .intuition-box { background: rgba(99, 102, 241, 0.1); border: 1px solid rgba(99, 102, 241, 0.28); border-radius: 10px; padding: 8px 10px; }
      .approach-card { background: #101624; border: 1px solid #222c42; border-radius: 10px; padding: 8px 10px; margin-top: 4px; }
      .approach-name { font-size: 12px; font-weight: 600; color: #f8fafc; }
      .sec-list, .sec-steps { margin: 2px 0 0; padding-left: 16px; font-size: 11.5px; color: #cbd5e1; line-height: 1.45; }
      .sec-list li, .sec-steps li { margin-bottom: 3px; }
    </style>
    <div class="card">
      <div class="header">
        <div class="brand">
          <span class="dot"></span>
          <span>CodeSync AI</span>
        </div>
        <div>
          <button class="icon-btn" id="cs-dashboard" title="Open Dashboard">↗</button>
          <button class="icon-btn" id="cs-minimize" title="Minimize">—</button>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${activeWidgetTab === 'sync' ? 'active' : ''}" id="cs-tab-sync">
          GitHub Sync
        </button>
        <button class="tab-btn ${activeWidgetTab === 'guide' ? 'active' : ''}" id="cs-tab-guide">
          Approach
        </button>
        <button class="tab-btn ${activeWidgetTab === 'hints' ? 'active' : ''}" id="cs-tab-hints">
          Hints (1-6)
        </button>
      </div>

      <div class="body">
        <div class="title">${escapeHtml(currentContext?.title || extractTitleFromDom(slug))}</div>
        ${
          activeWidgetTab === 'guide'
            ? renderGuideTabHtml()
            : activeWidgetTab === 'hints'
            ? renderHintsTabHtml()
            : `
          <div class="meta">
            <span class="chip">${escapeHtml(currentContext?.language || extractLanguageFromDom())}</span>
            ${currentContext?.difficulty ? `<span class="chip">${escapeHtml(currentContext.difficulty)}</span>` : ''}
            ${selectedRepo ? `<span class="chip">${escapeHtml(selectedRepo)}</span>` : `<span class="chip">No repo selected</span>`}
          </div>
          <div class="status-row">
            <span>${escapeHtml(statusText)}</span>
            ${
              currentContext?.existingHtmlUrl
                ? `<a href="${escapeHtml(currentContext.existingHtmlUrl)}" target="_blank" rel="noreferrer">View</a>`
                : ''
            }
          </div>
          ${
            statusNotice
              ? `<div class="notice ${state === 'error' ? 'err' : 'ok'}">${escapeHtml(statusNotice)}</div>`
              : currentContext?.lastError
              ? `<div class="notice err">${escapeHtml(currentContext.lastError)}</div>`
              : !isConnected
              ? `<div class="notice">Connect GitHub in CodeSync AI Settings to upload solutions.</div>`
              : !selectedRepo
              ? `<div class="notice">Select a target repository in CodeSync AI Settings.</div>`
              : ''
          }
          ${
            isModalOpen
              ? `
            <div class="form">
              <label>
                Target Folder
                <select id="cs-folder">
                  ${folderOptions
                    .map(
                      (opt) =>
                        `<option value="${escapeHtml(opt)}" ${
                          opt === activeFolder ? 'selected' : ''
                        }>${escapeHtml(opt)}</option>`
                    )
                    .join('')}
                </select>
              </label>
              <label>
                Filename
                <input id="cs-filename" type="text" value="${escapeHtml(
                  currentContext?.suggestedFilename || `${slug}.txt`
                )}" />
              </label>
              <label>
                Commit Message
                <input id="cs-commit" type="text" value="${escapeHtml(
                  `Solve ${currentContext?.title || slug} (${currentContext?.language || 'code'})`
                )}" />
              </label>
              <div class="actions">
                <button class="btn-primary" id="cs-confirm-upload" ${
                  state === 'uploading' ? 'disabled' : ''
                }>${state === 'uploading' ? 'Uploading...' : 'Confirm Upload'}</button>
                <button class="btn-secondary" id="cs-cancel-upload">Cancel</button>
              </div>
            </div>
          `
              : `
            <div class="actions">
              <button class="btn-primary" id="cs-open-upload" ${
                !isConnected || !selectedRepo || !currentContext?.accepted || state === 'uploading'
                  ? 'disabled'
                  : ''
              } title="${
                !currentContext?.accepted
                  ? 'Submit an Accepted solution on LeetCode first'
                  : 'Upload solution to GitHub'
              }">
                ${state === 'synced' ? 'Re-upload to GitHub' : 'Upload to GitHub'}
              </button>
              <button class="btn-secondary" id="cs-quick-explain">Approach</button>
              <button class="btn-secondary" id="cs-settings">Settings</button>
            </div>
          `
          }
        `
        }
      </div>
    </div>
  `;

  shadow.getElementById('cs-minimize')?.addEventListener('click', () => {
    isMinimized = true;
    renderWidget();
  });

  shadow.getElementById('cs-dashboard')?.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'OPEN_DASHBOARD' });
  });

  shadow.getElementById('cs-tab-sync')?.addEventListener('click', () => {
    activeWidgetTab = 'sync';
    renderWidget();
  });

  shadow.getElementById('cs-tab-guide')?.addEventListener('click', () => {
    activeWidgetTab = 'guide';
    renderWidget();
    loadProblemGuide(false);
  });

  shadow.getElementById('cs-tab-hints')?.addEventListener('click', () => {
    activeWidgetTab = 'hints';
    renderWidget();
    loadProgressiveHints(false);
  });

  shadow.getElementById('cs-load-hints')?.addEventListener('click', () => {
    loadProgressiveHints(true);
  });

  shadow.getElementById('cs-retry-hints')?.addEventListener('click', () => {
    loadProgressiveHints(true);
  });

  shadow.getElementById('cs-unlock-next-hint')?.addEventListener('click', () => {
    if (!currentHints) return;
    unlockedHintLevel = Math.min(6, unlockedHintLevel + 1);
    renderWidget();
    chrome.runtime.sendMessage({
      type: 'RECORD_HINT_LEVEL',
      payload: {
        titleSlug: currentHints.titleSlug,
        title: currentHints.title,
        difficulty: currentHints.difficulty,
        topicTags: currentHints.topicTags,
        level: unlockedHintLevel,
      },
    });
  });

  shadow.getElementById('cs-quick-explain')?.addEventListener('click', () => {
    activeWidgetTab = 'guide';
    renderWidget();
    loadProblemGuide(false);
  });

  shadow.getElementById('cs-load-guide')?.addEventListener('click', () => {
    loadProblemGuide(true);
  });

  shadow.getElementById('cs-retry-guide')?.addEventListener('click', () => {
    loadProblemGuide(true);
  });

  shadow.getElementById('cs-toggle-hints')?.addEventListener('click', () => {
    showHints = !showHints;
    renderWidget();
  });

  shadow.getElementById('cs-settings')?.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' });
  });

  shadow.getElementById('cs-open-upload')?.addEventListener('click', () => {
    statusNotice = '';
    isModalOpen = true;
    renderWidget();
  });

  shadow.getElementById('cs-cancel-upload')?.addEventListener('click', () => {
    isModalOpen = false;
    renderWidget();
  });

  shadow.getElementById('cs-confirm-upload')?.addEventListener('click', async () => {
    const folder = (shadow.getElementById('cs-folder') as HTMLSelectElement | null)?.value;
    const filename = (shadow.getElementById('cs-filename') as HTMLInputElement | null)?.value;
    const commitMessage = (shadow.getElementById('cs-commit') as HTMLInputElement | null)?.value;

    const editor = await requestEditorStateFromBridge();
    statusNotice = 'Uploading to GitHub...';
    if (currentContext) {
      currentContext = { ...currentContext, syncState: 'uploading' };
    }
    renderWidget();

    const resp = (await chrome.runtime.sendMessage({
      type: 'UPLOAD_PROBLEM',
      payload: {
        problem: currentContext,
        folder,
        filename,
        commitMessage,
        codeOverride: editor.code || currentContext?.code || '',
      },
    })) as { ok: boolean; error?: string; context?: ActiveProblemContext; record?: { filePath: string } };

    if (resp?.ok && resp.context) {
      currentContext = resp.context;
      statusNotice = `Uploaded ${resp.record?.filePath || ''}`;
      isModalOpen = false;
    } else {
      if (currentContext) {
        currentContext = { ...currentContext, syncState: 'error', lastError: resp?.error || 'Upload failed' };
      }
      statusNotice = resp?.error || 'Upload failed';
    }
    renderWidget();
  });
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function syncCurrentPageContext(): Promise<void> {
  const slug = getProblemSlug();
  if (!slug) return;
  currentSlug = slug;
  statusNotice = '';
  currentGuide = null;
  currentHints = null;
  unlockedHintLevel = 0;
  guideError = '';
  hintsError = '';
  showHints = false;

  const [stateResp, editor] = await Promise.all([
    chrome.runtime.sendMessage({ type: 'GET_ACTIVE_STATE' }) as Promise<{
      ok: boolean;
      connected?: boolean;
      settings?: { selectedRepoFullName?: string };
    }>,
    requestEditorStateFromBridge(),
  ]);

  isConnected = Boolean(stateResp?.connected);
  selectedRepo = stateResp?.settings?.selectedRepoFullName || '';

  const resp = (await chrome.runtime.sendMessage({
    type: 'PROBLEM_VIEWED',
    payload: {
      title: extractTitleFromDom(slug),
      titleSlug: slug,
      difficulty: extractDifficultyFromDom(),
      language: editor.language || extractLanguageFromDom(),
      code: editor.code,
    },
  })) as { ok: boolean; context?: ActiveProblemContext };

  if (resp?.ok && resp.context) {
    currentContext = resp.context;
  }
  renderWidget();
  if (activeWidgetTab === 'guide') {
    loadProblemGuide(false);
  } else if (activeWidgetTab === 'hints') {
    loadProgressiveHints(false);
  }
}

window.addEventListener('message', async (event) => {
  if (event.source !== window) return;
  const data = event.data as {
    source?: string;
    type?: string;
    outcome?: string;
    slug?: string;
    language?: string;
    code?: string;
    runtime?: string;
    memory?: string;
  };
  if (!data || data.source !== 'codesync-bridge') return;

  if (data.type === 'SUBMISSION_OUTCOME') {
    const slug = data.slug || getProblemSlug();
    if (!slug || !data.outcome) return;
    chrome.runtime.sendMessage({
      type: 'SUBMISSION_OUTCOME',
      payload: {
        titleSlug: slug,
        title: extractTitleFromDom(slug),
        difficulty: extractDifficultyFromDom(),
        outcome: data.outcome,
        language: data.language || extractLanguageFromDom(),
      },
    });
    return;
  }

  if (data.type !== 'SUBMISSION_ACCEPTED') return;

  const slug = data.slug || getProblemSlug();
  if (!slug) return;

  isMinimized = false;
  activeWidgetTab = 'sync';
  statusNotice = 'Accepted submission detected! Checking GitHub...';
  renderWidget();

  const resp = (await chrome.runtime.sendMessage({
    type: 'SUBMISSION_ACCEPTED',
    payload: {
      title: extractTitleFromDom(slug),
      titleSlug: slug,
      difficulty: extractDifficultyFromDom(),
      language: data.language || extractLanguageFromDom(),
      code: data.code || extractCodeFromDomFallback(),
      runtime: data.runtime,
      memory: data.memory,
    },
  })) as { ok: boolean; context?: ActiveProblemContext };

  if (resp?.ok && resp.context) {
    currentContext = resp.context;
    statusNotice =
      resp.context.syncState === 'synced'
        ? `Synced at ${resp.context.existingPath}`
        : 'Accepted! Click Upload to GitHub to save.';
  }
  renderWidget();
});

// Observe LeetCode SPA route transitions without unnecessary background polling when tab is hidden
let lastUrl = window.location.href;
function checkUrlTransition() {
  if (document.hidden) return;
  if (window.location.href !== lastUrl) {
    lastUrl = window.location.href;
    const nextSlug = getProblemSlug();
    if (nextSlug && nextSlug !== currentSlug) {
      isModalOpen = false;
      syncCurrentPageContext().catch(() => undefined);
    }
  }
}

window.addEventListener('popstate', checkUrlTransition);
document.addEventListener('visibilitychange', checkUrlTransition);
window.setInterval(checkUrlTransition, 1500);

window.setTimeout(() => {
  syncCurrentPageContext().catch(() => undefined);
}, 700);
