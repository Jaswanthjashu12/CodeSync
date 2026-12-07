// Runs in MAIN world on https://leetcode.com/problems/*
// Observes LeetCode submission network responses and Monaco editor models safely without violating CSP.

(function initCodeSyncBridge() {
  const BRIDGE_SOURCE = 'codesync-bridge';
  let lastSubmittedCode = '';
  let lastSubmittedLang = '';
  let lastSubmittedSlug = '';
  let lastSubmitAt = 0;
  const pendingSubmissionIds = new Set<string>();
  const processedCheckIds = new Set<string>();

  function getSlugFromLocation(): string {
    const match = window.location.pathname.match(/^\/problems\/([^/]+)/);
    return match ? match[1] : '';
  }

  function readMonacoCode(): string {
    try {
      const monaco = (window as unknown as {
        monaco?: { editor?: { getModels?: () => Array<{ getValue: () => string }> } };
      }).monaco;
      const models = monaco?.editor?.getModels?.();
      if (models && models.length > 0) {
        return models[0].getValue() || '';
      }
    } catch {
      // ignore
    }
    return '';
  }

  function readMonacoLanguage(): string {
    try {
      const monaco = (window as unknown as {
        monaco?: { editor?: { getModels?: () => Array<{ getLanguageId?: () => string }> } };
      }).monaco;
      const models = monaco?.editor?.getModels?.();
      const langId = models?.[0]?.getLanguageId?.();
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
      window.postMessage(
        {
          source: BRIDGE_SOURCE,
          type: 'EDITOR_STATE',
          requestId: data.requestId,
          code: readMonacoCode() || lastSubmittedCode,
          language: readMonacoLanguage() || lastSubmittedLang,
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
        lastSubmitAt = Date.now();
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
          lastSubmitAt = Date.now();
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
        const belongsToRealSubmit =
          pendingSubmissionIds.has(effectiveId) ||
          pendingSubmissionIds.has(checkSubmissionId) ||
          (lastSubmitAt > 0 && Date.now() - lastSubmitAt < 120_000);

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
            const slug = getSlugFromLocation() || lastSubmittedSlug;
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
