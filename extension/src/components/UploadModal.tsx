import { Loader2, ShieldCheck, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { RECOMMENDED_FOLDERS } from '../constants/folders';
import { hasRepoWriteAccess, startGitHubOAuth } from '../services/auth';
import { getAuthState } from '../services/storage';
import type { ActiveProblemContext, ExtensionSettings, GitHubRepo } from '../types';

export function UploadModal({
  problem,
  repos,
  settings,
  onClose,
  onUploaded,
}: {
  problem: ActiveProblemContext;
  repos: GitHubRepo[];
  settings: ExtensionSettings;
  onClose: () => void;
  onUploaded: () => void;
}) {
  const defaultRepo =
    repos.find((r) => r.fullName === settings.selectedRepoFullName) ?? repos[0] ?? null;

  const [selectedRepoFullName, setSelectedRepoFullName] = useState(
    defaultRepo?.fullName || settings.selectedRepoFullName
  );
  const [folder, setFolder] = useState(problem.suggestedFolder || `${settings.rootFolder}/General`);
  const [filename, setFilename] = useState(problem.suggestedFilename);
  const [commitMessage, setCommitMessage] = useState(
    `Solve ${problem.questionFrontendId ? `${problem.questionFrontendId}. ` : ''}${problem.title} (${
      problem.language
    })`
  );
  const [code, setCode] = useState(problem.code);
  const [uploading, setUploading] = useState(false);
  const [writeAllowed, setWriteAllowed] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAuthState().then((auth) => {
      setWriteAllowed(hasRepoWriteAccess(auth));
    });
  }, []);

  const folderOptions = Array.from(
    new Set([
      problem.suggestedFolder,
      ...RECOMMENDED_FOLDERS.map((f) => `${settings.rootFolder || 'LeetCode'}/${f}`),
    ])
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const chosenRepo = repos.find((r) => r.fullName === selectedRepoFullName);
    const owner = chosenRepo?.owner || settings.selectedRepoOwner;
    const repo = chosenRepo?.name || settings.selectedRepoName;
    const branch = chosenRepo?.defaultBranch || settings.selectedRepoBranch;

    if (!owner || !repo) {
      setError('Please select a GitHub repository.');
      return;
    }
    if (!code.trim()) {
      setError('Solution code cannot be empty.');
      return;
    }

    setUploading(true);
    try {
      const resp = (await chrome.runtime.sendMessage({
        type: 'UPLOAD_PROBLEM',
        payload: {
          problem,
          owner,
          repo,
          branch,
          folder,
          filename,
          commitMessage,
          codeOverride: code,
        },
      })) as { ok: boolean; error?: string };

      if (!resp?.ok) {
        throw new Error(resp?.error || 'Upload failed.');
      }
      onUploaded();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-borderSubtle bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-borderSubtle px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Upload Solution to GitHub</h3>
            <p className="text-xs text-slate-400">
              {problem.title} • {problem.language}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-surfaceElevated hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Repository</label>
            <select
              value={selectedRepoFullName}
              onChange={(e) => setSelectedRepoFullName(e.target.value)}
              className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-slate-100 outline-none focus:border-accent"
            >
              {repos.length === 0 && selectedRepoFullName ? (
                <option value={selectedRepoFullName}>{selectedRepoFullName}</option>
              ) : null}
              {repos.map((r) => (
                <option key={r.id} value={r.fullName}>
                  {r.fullName} {r.isPrivate ? '(Private)' : '(Public)'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Folder</label>
              <select
                value={folder}
                onChange={(e) => setFolder(e.target.value)}
                className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-slate-100 outline-none focus:border-accent"
              >
                {folderOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Filename</label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Commit Message</label>
            <input
              type="text"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              className="w-full rounded-xl border border-borderSubtle bg-canvas px-3 py-2 text-xs text-slate-100 outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Captured Code ({code.split('\n').length} lines)
            </label>
            <textarea
              rows={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste or review your accepted solution code..."
              className="w-full rounded-xl border border-borderSubtle bg-canvas p-3 font-mono text-xs text-slate-200 outline-none focus:border-accent"
            />
          </div>

          {!writeAllowed ? (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <p className="font-semibold">Repository write permission not enabled</p>
              <p className="mt-1 text-amber-200/80">
                Your current GitHub session uses minimal read-only permissions. Grant write access to
                upload solutions.
              </p>
              <button
                type="button"
                onClick={() => startGitHubOAuth({ enableUpload: true })}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Enable Solution Uploading
              </button>
            </div>
          ) : null}

          {error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          ) : null}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-borderSubtle bg-surfaceElevated px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover disabled:opacity-60"
            >
              {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {uploading ? 'Uploading...' : 'Commit & Push'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
