// Runs in MAIN world on https://leetcode.com/problems/*
// Observes LeetCode submission network responses and Monaco editor models safely without violating CSP.

(function initCodeSyncBridge() {
  const BRIDGE_SOURCE = 'codesync-bridge';
  let lastSubmittedCode = '';
  let lastSubmittedLang = '';
  let lastSubmittedSlug = '';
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

    // Capture outgoing submit payload
    if (urlStr.includes('/problems/') && urlStr.includes('/submit/') && init?.body && typeof init.body === 'string') {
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

    // Observe submission polling check response
    if (urlStr.includes('/submissions/detail/') && urlStr.includes('/check/')) {
      try {
        const cloned = response.clone();
        const payload = (await cloned.json()) as {
          state?: string;
          status_msg?: string;
          submission_id?: string | number;
          lang?: string;
          pretty_lang?: string;
          status_runtime?: string;
          status_memory?: string;
          code?: string;
        };

        if (payload.state === 'SUCCESS' && payload.status_msg) {
          const checkId = `${String(payload.submission_id || urlStr)}:${payload.status_msg}`;
          if (!processedCheckIds.has(checkId)) {
            processedCheckIds.add(checkId);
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

            if (payload.status_msg === 'Accepted') {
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
