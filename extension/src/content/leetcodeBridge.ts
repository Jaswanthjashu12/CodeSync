// Runs in MAIN world on https://leetcode.com/problems/*
// Observes LeetCode submission network responses and Monaco editor models safely without violating CSP.

(function initCodeSyncBridge() {
  const BRIDGE_SOURCE = 'codesync-bridge';
  let lastSubmittedCode = '';
  let lastSubmittedLang = '';
  let lastSubmittedSlug = '';
  const pendingSubmissionIds = new Set<string>();
  const processedCheckIds = new Set<string>();

  function getSlugFromLocation(): string {
    const match = window.location.pathname.match(/^\/problems\/([^/]+)/);
    return match ? match[1] : '';
  }

  function readMonacoCode(): string {
    try {
      const monaco = (window as unknown as {
        monaco?: {
          editor?: {
            getEditors?: () => Array<{
              getDomNode?: () => HTMLElement | null;
              hasTextFocus?: () => boolean;
              getModel?: () => { getValue?: () => string; isDisposed?: () => boolean } | null;
            }>;
            getModels?: () => Array<{
              getValue: () => string;
              getLanguageId?: () => string;
              isDisposed?: () => boolean;
            }>;
          };
        };
      }).monaco;

      // Prefer the currently visible/mounted Monaco code editor (tallest visible editor or focused editor)
      const editors = monaco?.editor?.getEditors?.() ?? [];
      const visibleEditors = editors.filter((ed) => {
        const node = ed.getDomNode?.();
        if (!node || node.offsetParent === null) return false;
        const rect = node.getBoundingClientRect?.();
        return !rect || rect.height >= 80;
      });
      const focused = visibleEditors.find((ed) => ed.hasTextFocus?.());
      const activeEditor = focused ?? visibleEditors[visibleEditors.length - 1] ?? visibleEditors[0];
      const editorVal = activeEditor?.getModel?.()?.getValue?.() ?? '';
      if (editorVal.trim()) return editorVal;

      const models = (monaco?.editor?.getModels?.() ?? []).filter((m) => !m.isDisposed?.());
      if (models.length > 0) {
        return models[models.length - 1].getValue() || '';
      }
    } catch {
      // ignore
    }
    return '';
  }

  function readMonacoLanguage(): string {
    try {
      const monaco = (window as unknown as {
        monaco?: {
          editor?: {
            getEditors?: () => Array<{
              getDomNode?: () => HTMLElement | null;
              getModel?: () => { getLanguageId?: () => string } | null;
            }>;
            getModels?: () => Array<{ getLanguageId?: () => string; isDisposed?: () => boolean }>;
          };
        };
      }).monaco;
      const editors = monaco?.editor?.getEditors?.() ?? [];
      const visible = editors.find((ed) => {
        const node = ed.getDomNode?.();
        if (!node || node.offsetParent === null) return false;
        const rect = node.getBoundingClientRect?.();
        return !rect || rect.height >= 80;
      });
      const activeLang = visible?.getModel?.()?.getLanguageId?.();
      if (activeLang) return activeLang;

      const models = (monaco?.editor?.getModels?.() ?? []).filter((m) => !m.isDisposed?.());
      const langId = models[models.length - 1]?.getLanguageId?.();
      if (langId) return langId;
    } catch {
      // ignore
    }
    return '';
  }

  window.addEventListener('message', (event) => {
    if (event.source !== window) return;
    const data = event.data as { source?: string; type?: string; requestId?: string } | undefined;
    if (!data || data.source !== 'codesync-content') return;

    if (data.type === 'REQUEST_EDITOR_STATE') {
      const slug = getSlugFromLocation();
      const sameSubmittedProblem = Boolean(slug && lastSubmittedSlug && slug === lastSubmittedSlug);
      window.postMessage(
        {
          source: BRIDGE_SOURCE,
          type: 'EDITOR_STATE',
          requestId: data.requestId,
          code: readMonacoCode() || (sameSubmittedProblem ? lastSubmittedCode : ''),
          language: readMonacoLanguage() || (sameSubmittedProblem ? lastSubmittedLang : ''),
        },
        window.location.origin
      );
    }
  });

  const originalFetch = window.fetch.bind(window);
  window.fetch = async function patchedFetch(input: RequestInfo | URL, init?: RequestInit) {
    const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

    const isSubmitRequest = urlStr.includes('/problems/') && urlStr.includes('/submit/');

    // Capture outgoing submit payload
    if (isSubmitRequest && init?.body && typeof init.body === 'string') {
      try {
        const parsed = JSON.parse(init.body) as { lang?: string; typed_code?: string };
        if (parsed.typed_code) lastSubmittedCode = parsed.typed_code;
        if (parsed.lang) lastSubmittedLang = parsed.lang;
        lastSubmittedSlug = getSlugFromLocation();
      } catch {
        // ignore non-JSON body
      }
    }

    const response = await originalFetch(input, init);

    if (isSubmitRequest) {
      try {
        const submitClone = response.clone();
        const submitJson = (await submitClone.json()) as { submission_id?: string | number };
        if (submitJson?.submission_id !== undefined && submitJson?.submission_id !== null) {
          pendingSubmissionIds.add(String(submitJson.submission_id));
        }
      } catch {
        // ignore non-JSON submit response
      }
    }

    // Observe ONLY real numeric submission polling check responses (never sample Run Code "runcode_" checks)
    const numericCheckMatch = urlStr.match(/\/submissions\/detail\/(\d+)\/check\//i);
    if (numericCheckMatch && !urlStr.includes('runcode_')) {
      const checkSubmissionId = numericCheckMatch[1];
      try {
        const cloned = response.clone();
        const payload = (await cloned.json()) as {
          state?: string;
          status_msg?: string;
          run_success?: boolean;
          total_correct?: number;
          total_testcases?: number;
          submission_id?: string | number;
          lang?: string;
          pretty_lang?: string;
          status_runtime?: string;
          status_memory?: string;
          code?: string;
        };

        const effectiveId = String(payload.submission_id || checkSubmissionId);
        const currentSlug = getSlugFromLocation();
        const belongsToRealSubmit =
          (pendingSubmissionIds.has(effectiveId) ||
            pendingSubmissionIds.has(checkSubmissionId)) &&
          (!lastSubmittedSlug || !currentSlug || lastSubmittedSlug === currentSlug);

        if (belongsToRealSubmit && payload.state === 'SUCCESS' && payload.status_msg) {
          const checkId = `${effectiveId}:${payload.status_msg}`;
          if (!processedCheckIds.has(checkId)) {
            processedCheckIds.add(checkId);
            pendingSubmissionIds.delete(effectiveId);
            pendingSubmissionIds.delete(checkSubmissionId);
            if (processedCheckIds.size > 50) {
              const oldest = processedCheckIds.values().next().value;
              if (oldest) processedCheckIds.delete(oldest);
            }
            const slug = currentSlug || lastSubmittedSlug;
            const rawCode = payload.code || readMonacoCode() || lastSubmittedCode || '';
            const code = rawCode.trim().length >= 10 ? rawCode : '';
            const lang = payload.lang || payload.pretty_lang || lastSubmittedLang || readMonacoLanguage();

            window.postMessage(
              {
                source: BRIDGE_SOURCE,
                type: 'SUBMISSION_OUTCOME',
                outcome: payload.status_msg,
                slug,
                language: lang,
                code,
                runtime: payload.status_runtime,
                memory: payload.status_memory,
              },
              window.location.origin
            );

            const allCasesPassed =
              payload.total_testcases === undefined ||
              payload.total_correct === undefined ||
              payload.total_correct === payload.total_testcases;

            if (payload.status_msg === 'Accepted' && payload.run_success !== false && allCasesPassed) {
              window.postMessage(
                {
                  source: BRIDGE_SOURCE,
                  type: 'SUBMISSION_ACCEPTED',
                  slug,
                  language: lang,
                  code,
                  runtime: payload.status_runtime,
                  memory: payload.status_memory,
                },
                window.location.origin
              );
            }
          }
        }
      } catch {
        // ignore non-JSON or aborted responses
      }
    }

    return response;
  };
})();
