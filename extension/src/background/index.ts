import {
  disconnectGitHub,
  hasRepoWriteAccess,
  startGitHubOAuth,
  verifySession,
} from '../services/auth';
import { fetchProblemGuide, fetchProblemMetadata, fetchProgressiveHints } from '../services/leetcode';
import {
  fetchLatestAcceptedSubmission,
  fetchSolvedProblemsFromBrowserSession,
} from '../services/leetcodeSession';
import {
  appendSyncedSolution,
  getAuthState,
  getLocalValue,
  getSettings,
  recordHintLevel,
  recordProblemAttempt,
} from '../services/storage';
import {
  evaluateProblemContext,
  refreshDSAIntelligenceReport,
  syncAllDashboardData,
  uploadProblemToGitHub,
} from '../services/sync';
import type { ActiveProblemContext, Difficulty, SubmissionOutcome } from '../types';

const REFRESH_ALARM = 'codesync-periodic-refresh';

async function schedulePeriodicRefresh(): Promise<void> {
  const settings = await getSettings();
  await chrome.alarms.clear(REFRESH_ALARM);
  const minutes = Math.max(5, settings.autoRefreshMinutes || 30);
  chrome.alarms.create(REFRESH_ALARM, { periodInMinutes: minutes });
}

chrome.runtime.onInstalled.addListener(() => {
  schedulePeriodicRefresh().catch(() => undefined);
});

chrome.runtime.onStartup.addListener(() => {
  schedulePeriodicRefresh().catch(() => undefined);
  verifySession().catch(() => undefined);
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === REFRESH_ALARM) {
    syncAllDashboardData().catch(() => undefined);
  }
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'sync' && changes.codesync_settings) {
    schedulePeriodicRefresh().catch(() => undefined);
  }
});

const handledOAuthUrls = new Set<string>();

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  const currentUrl = changeInfo.url || tab.url;
  if (!currentUrl || !currentUrl.includes('/auth/github/complete')) return;
  if (handledOAuthUrls.has(currentUrl)) return;

  try {
    const settings = await getSettings();
    const backendOrigin = new URL(settings.backendUrl).origin;
    const parsed = new URL(currentUrl);
    if (parsed.origin !== backendOrigin && parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
      return;
    }

    handledOAuthUrls.add(currentUrl);
    setTimeout(() => handledOAuthUrls.delete(currentUrl), 60_000);

    const dashboardUrl = chrome.runtime.getURL(`dashboard.html${parsed.search}`);
    await chrome.tabs.update(tabId, { url: dashboardUrl });
  } catch {
    // ignore malformed URLs
  }
});

export interface RuntimeMessage {
  type: string;
  payload?: Record<string, unknown>;
}

chrome.runtime.onMessage.addListener((message: RuntimeMessage, _sender, sendResponse) => {
  (async () => {
    switch (message.type) {
      case 'PING': {
        sendResponse({ ok: true });
        return;
      }

      case 'OPEN_DASHBOARD': {
        const url = chrome.runtime.getURL('dashboard.html');
        await chrome.tabs.create({ url });
        sendResponse({ ok: true });
        return;
      }

      case 'OPEN_OPTIONS': {
        await chrome.runtime.openOptionsPage();
        sendResponse({ ok: true });
        return;
      }

      case 'SYNC_ALL': {
        const result = await syncAllDashboardData({ forceRefresh: true });
        sendResponse({ ok: true, ...result });
        return;
      }

      case 'CONNECT_GITHUB_OAUTH': {
        const payload = (message.payload ?? {}) as {
          enableUpload?: boolean;
          includePrivateRepos?: boolean;
        };
        await startGitHubOAuth({
          enableUpload: payload.enableUpload,
          includePrivateRepos: payload.includePrivateRepos,
        });
        sendResponse({ ok: true, started: true });
        return;
      }

      case 'DISCONNECT_GITHUB': {
        await disconnectGitHub();
        sendResponse({ ok: true });
        return;
      }

      case 'GET_ACTIVE_STATE': {
        const [settings, auth, activeProblem] = await Promise.all([
          getSettings(),
          getAuthState(),
          getLocalValue('activeProblem'),
        ]);
        sendResponse({
          ok: true,
          settings: {
            selectedRepoFullName: settings.selectedRepoFullName,
            selectedRepoOwner: settings.selectedRepoOwner,
            selectedRepoName: settings.selectedRepoName,
            selectedRepoBranch: settings.selectedRepoBranch,
            rootFolder: settings.rootFolder,
            autoUploadOnAccept: settings.autoUploadOnAccept,
          },
          connected: auth.connected,
          githubUser: auth.user?.login ?? null,
          activeProblem,
        });
        return;
      }

      case 'PROBLEM_VIEWED': {
        const p = (message.payload ?? {}) as {
          title?: string;
          titleSlug?: string;
          difficulty?: Difficulty;
          topicTags?: string[];
          language?: string;
          code?: string;
        };

        if (!p.titleSlug) {
          sendResponse({ ok: false, error: 'Missing titleSlug' });
          return;
        }

        const context = await evaluateProblemContext({
          title: p.title || p.titleSlug,
          titleSlug: p.titleSlug,
          difficulty: p.difficulty,
          topicTags: p.topicTags ?? [],
          language: p.language || 'python3',
          code: p.code || '',
          accepted: false,
        });

        sendResponse({ ok: true, context });
        return;
      }

      case 'SUBMISSION_ACCEPTED': {
        const p = (message.payload ?? {}) as {
          title?: string;
          titleSlug?: string;
          difficulty?: Difficulty;
          topicTags?: string[];
          language?: string;
          code?: string;
          runtime?: string;
          memory?: string;
        };

        if (!p.titleSlug) {
          sendResponse({ ok: false, error: 'Missing titleSlug' });
          return;
        }

        let context = await evaluateProblemContext({
          title: p.title || p.titleSlug,
          titleSlug: p.titleSlug,
          difficulty: p.difficulty,
          topicTags: p.topicTags ?? [],
          language: p.language || 'python3',
          code: p.code || '',
          accepted: true,
          runtime: p.runtime,
          memory: p.memory,
        });

        const [settings, auth] = await Promise.all([getSettings(), getAuthState()]);
        if (
          settings.autoUploadOnAccept &&
          auth.connected &&
          hasRepoWriteAccess(auth) &&
          settings.selectedRepoOwner &&
          settings.selectedRepoName &&
          context.accepted &&
          context.syncState !== 'synced' &&
          context.code.trim().length >= 20
        ) {
          try {
            const record = await uploadProblemToGitHub({ problem: context });
            context = {
              ...context,
              syncState: 'synced',
              existingPath: record.filePath,
              existingHtmlUrl: record.htmlUrl,
            };
            chrome.notifications.create({
              type: 'basic',
              iconUrl: chrome.runtime.getURL('icons/icon128.png'),
              title: 'CodeSync AI: Solution Synced',
              message: `Uploaded ${record.filePath} to ${record.repoFullName}`,
            });
          } catch (err) {
            context = {
              ...context,
              syncState: 'error',
              lastError: err instanceof Error ? err.message : 'Auto-upload failed.',
            };
          }
        }

        // Force-refresh LeetCode stats quietly after an accepted submission so counts never lag behind
        syncAllDashboardData({ forceRefresh: true }).catch(() => undefined);
        sendResponse({ ok: true, context });
        return;
      }

      case 'UPLOAD_PROBLEM': {
        const p = (message.payload ?? {}) as {
          problem?: ActiveProblemContext;
          folder?: string;
          filename?: string;
          commitMessage?: string;
          codeOverride?: string;
          owner?: string;
          repo?: string;
          branch?: string;
        };

        const active = p.problem || (await getLocalValue('activeProblem'));
        if (!active) {
          sendResponse({ ok: false, error: 'No active LeetCode problem found.' });
          return;
        }
        if (!active.accepted) {
          sendResponse({
            ok: false,
            error: 'Submit an Accepted solution on LeetCode first before uploading to GitHub.',
          });
          return;
        }

        const record = await uploadProblemToGitHub({
          problem: active,
          folder: p.folder,
          filename: p.filename,
          commitMessage: p.commitMessage,
          codeOverride: p.codeOverride,
          owner: p.owner,
          repo: p.repo,
          branch: p.branch,
        });

        const updatedContext = await getLocalValue('activeProblem');
        syncAllDashboardData({ forceRefresh: true }).catch(() => undefined);
        sendResponse({ ok: true, record, context: updatedContext });
        return;
      }

      case 'FETCH_SOLVED_PROBLEMS': {
        const result = await fetchSolvedProblemsFromBrowserSession();
        sendResponse({ ok: true, ...result });
        return;
      }

      case 'PREPARE_SOLVED_PROBLEM': {
        const p = (message.payload ?? {}) as { titleSlug?: string };
        if (!p.titleSlug) {
          sendResponse({ ok: false, error: 'Missing titleSlug' });
          return;
        }
        const sub = await fetchLatestAcceptedSubmission(p.titleSlug);
        const context = await evaluateProblemContext({
          title: sub.title,
          titleSlug: sub.titleSlug,
          questionFrontendId: sub.questionFrontendId,
          difficulty: sub.difficulty,
          topicTags: sub.topicTags,
          language: sub.language,
          code: sub.code,
          accepted: true,
        });
        sendResponse({ ok: true, context });
        return;
      }

      case 'UPLOAD_SOLVED_PROBLEM': {
        const p = (message.payload ?? {}) as {
          titleSlug?: string;
          skipIfExists?: boolean;
        };
        if (!p.titleSlug) {
          sendResponse({ ok: false, error: 'Missing titleSlug' });
          return;
        }

        const [settings, auth] = await Promise.all([getSettings(), getAuthState()]);
        if (!auth.connected) {
          sendResponse({ ok: false, error: 'Connect your GitHub account first.' });
          return;
        }
        if (!hasRepoWriteAccess(auth)) {
          sendResponse({
            ok: false,
            error: 'Enable Solution Uploading first to grant GitHub repository write access.',
          });
          return;
        }
        if (!settings.selectedRepoOwner || !settings.selectedRepoName) {
          sendResponse({ ok: false, error: 'Select a target GitHub repository first.' });
          return;
        }

        const sub = await fetchLatestAcceptedSubmission(p.titleSlug);
        const context = await evaluateProblemContext({
          title: sub.title,
          titleSlug: sub.titleSlug,
          questionFrontendId: sub.questionFrontendId,
          difficulty: sub.difficulty,
          topicTags: sub.topicTags,
          language: sub.language,
          code: sub.code,
          accepted: true,
        });

        if (p.skipIfExists && context.syncState === 'synced' && context.existingPath) {
          await appendSyncedSolution({
            id: `${settings.selectedRepoFullName}:${context.existingPath}`,
            title: context.title,
            titleSlug: context.titleSlug,
            questionFrontendId: context.questionFrontendId,
            difficulty: context.difficulty,
            topicTags: context.topicTags,
            language: context.language,
            repoFullName: settings.selectedRepoFullName,
            filePath: context.existingPath,
            htmlUrl: context.existingHtmlUrl || '',
            commitSha: 'existing',
            syncedAt: new Date().toISOString(),
          });
          sendResponse({
            ok: true,
            skipped: true,
            filePath: context.existingPath,
            htmlUrl: context.existingHtmlUrl,
          });
          return;
        }

        const record = await uploadProblemToGitHub({ problem: context });
        sendResponse({ ok: true, skipped: false, record });
        return;
      }

      case 'EXPLAIN_PROBLEM': {
        const p = (message.payload ?? {}) as { titleSlug?: string };
        if (!p.titleSlug) {
          sendResponse({ ok: false, error: 'Missing titleSlug' });
          return;
        }
        const guide = await fetchProblemGuide(p.titleSlug);
        sendResponse({ ok: true, guide });
        return;
      }

      case 'GET_PROGRESSIVE_HINTS': {
        const p = (message.payload ?? {}) as { titleSlug?: string };
        if (!p.titleSlug) {
          sendResponse({ ok: false, error: 'Missing titleSlug' });
          return;
        }
        const hints = await fetchProgressiveHints(p.titleSlug);
        sendResponse({ ok: true, hints });
        return;
      }

      case 'RECORD_HINT_LEVEL': {
        const p = (message.payload ?? {}) as {
          titleSlug?: string;
          title?: string;
          difficulty?: Difficulty;
          topicTags?: string[];
          level?: number;
        };
        if (!p.titleSlug || !p.level) {
          sendResponse({ ok: false, error: 'Missing titleSlug or level' });
          return;
        }
        await recordHintLevel({
          titleSlug: p.titleSlug,
          title: p.title || p.titleSlug,
          difficulty: p.difficulty,
          topicTags: p.topicTags ?? [],
          level: p.level,
        });
        refreshDSAIntelligenceReport().catch(() => undefined);
        sendResponse({ ok: true });
        return;
      }

      case 'SUBMISSION_OUTCOME': {
        const p = (message.payload ?? {}) as {
          titleSlug?: string;
          title?: string;
          difficulty?: Difficulty;
          outcome?: string;
          language?: string;
        };
        if (!p.titleSlug || !p.outcome) {
          sendResponse({ ok: false, error: 'Missing titleSlug or outcome' });
          return;
        }
        const meta = await fetchProblemMetadata(p.titleSlug);
        const validOutcomes: SubmissionOutcome[] = [
          'Accepted',
          'Wrong Answer',
          'Time Limit Exceeded',
          'Memory Limit Exceeded',
          'Runtime Error',
          'Compile Error',
        ];
        const outcome: SubmissionOutcome = validOutcomes.includes(p.outcome as SubmissionOutcome)
          ? (p.outcome as SubmissionOutcome)
          : 'Other';

        await recordProblemAttempt({
          titleSlug: p.titleSlug,
          title: meta?.title || p.title || p.titleSlug,
          difficulty: meta?.difficulty || p.difficulty,
          topicTags: meta?.topicTags.map((t) => t.name) ?? [],
          outcome,
          language: p.language,
        });
        refreshDSAIntelligenceReport().catch(() => undefined);
        sendResponse({ ok: true });
        return;
      }

      default:
        sendResponse({ ok: false, error: `Unknown message type: ${message.type}` });
    }
  })().catch((err) => {
    sendResponse({
      ok: false,
      error: err instanceof Error ? err.message : 'Unexpected background error.',
    });
  });

  return true;
});
