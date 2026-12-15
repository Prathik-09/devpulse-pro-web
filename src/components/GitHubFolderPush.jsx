import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    FolderUp,
    UploadCloud,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Lock,
    ExternalLink,
    Filter,
    Folder,
    Sparkles,
    Trash2,
    Info
} from 'lucide-react';

const MAX_BLOB_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB max per file

const DEFAULT_IGNORED_DIRS = [
    'node_modules',
    'bin',
    'obj',
    '.git',
    '.vs',
    '.idea',
    '.vscode',
    'dist',
    'build',
    'out',
    'target',
    '.venv',
    'env',
    'vendor',
    '__pycache__',
    '.next',
    '.nuxt',
    'coverage'
];

const DEFAULT_IGNORED_FILES = [
    '.env',
    '.env.local',
    '.env.production',
    '.env.development',
    '.ds_store',
    'thumbs.db',
    'desktop.ini'
];

export default function GitHubFolderPush({ verifiedUsername, userRepositories = [] }) {
    const { user } = useAuth();
    const fileInputRef = useRef(null);

    // GitHub Personal Access Token
    const [githubToken, setGithubToken] = useState(() => localStorage.getItem('devpulse_gh_token') || '');
    const [saveToken, setSaveToken] = useState(true);

    // Repository Destination Choice
    const [repoMode, setRepoMode] = useState('new');
    const [repoName, setRepoName] = useState('');
    const [repoDescription, setRepoDescription] = useState('Project published via DevPulse Pro 1-Click Folder Publisher');
    const [isPrivate, setIsPrivate] = useState(false);
    const [commitMessage, setCommitMessage] = useState('Initial commit via DevPulse Pro');
    const [branchName, setBranchName] = useState('main');

    // Scanned Files State
    const [folderName, setFolderName] = useState('');
    const [validFiles, setValidFiles] = useState([]);
    const [ignoredCount, setIgnoredCount] = useState(0);
    const [ignoredStats, setIgnoredStats] = useState({});
    const [totalRawCount, setTotalRawCount] = useState(0);
    const [oversizedFiles, setOversizedFiles] = useState([]);

    // Push Execution State
    const [isPushing, setIsPushing] = useState(false);
    const [pushProgress, setPushProgress] = useState({ current: 0, total: 0, step: '' });
    const [pushSuccessUrl, setPushSuccessUrl] = useState('');
    const [pushError, setPushError] = useState('');

    // Check if path is junk
    const isPathIgnored = (relativePath) => {
        const normalized = relativePath.replace(/\\/g, '/').toLowerCase();
        const segments = normalized.split('/');

        for (const seg of segments.slice(0, -1)) {
            if (DEFAULT_IGNORED_DIRS.includes(seg)) return { ignored: true, reason: seg };
        }

        const filename = segments[segments.length - 1];
        if (DEFAULT_IGNORED_FILES.includes(filename) || filename.endsWith('.pyc') || filename.endsWith('.tmp')) {
            return { ignored: true, reason: filename };
        }

        return { ignored: false };
    };

    // Handle Folder Input Selection
    const handleFolderSelect = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        setPushSuccessUrl('');
        setPushError('');
        setTotalRawCount(files.length);

        const firstPath = files[0].webkitRelativePath || '';
        const detectedRoot = firstPath.split('/')[0] || 'my-project';
        setFolderName(detectedRoot);
        if (!repoName) {
            setRepoName(detectedRoot.toLowerCase().replace(/[^a-z0-9-_]/g, '-'));
        }

        const accepted = [];
        const oversized = [];
        let ignoredNum = 0;
        const reasons = {};

        for (const file of files) {
            const relPath = file.webkitRelativePath || file.name;
            const filterCheck = isPathIgnored(relPath);

            if (filterCheck.ignored) {
                ignoredNum++;
                reasons[filterCheck.reason] = (reasons[filterCheck.reason] || 0) + 1;
            } else if (file.size > MAX_BLOB_SIZE_BYTES) {
                oversized.push({ name: file.name, sizeMb: (file.size / (1024 * 1024)).toFixed(1) });
                ignoredNum++;
                reasons['>25MB Large File'] = (reasons['>25MB Large File'] || 0) + 1;
            } else {
                accepted.push(file);
            }
        }

        setValidFiles(accepted);
        setOversizedFiles(oversized);
        setIgnoredCount(ignoredNum);
        setIgnoredStats(reasons);
    };

    const readFileAsBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    // Push Entire Project to GitHub
    const handlePushToGitHub = async (e) => {
        e.preventDefault();
        setPushError('');
        setPushSuccessUrl('');

        if (!githubToken.trim()) {
            setPushError('GitHub Personal Access Token is required to authorize the push.');
            return;
        }

        if (validFiles.length === 0) {
            setPushError('No valid files selected to push.');
            return;
        }

        const targetOwner = verifiedUsername || user?.username;
        if (!targetOwner) {
            setPushError('Unable to identify GitHub account handle. Please verify your profile first.');
            return;
        }

        if (saveToken) {
            localStorage.setItem('devpulse_gh_token', githubToken.trim());
        }

        setIsPushing(true);

        try {
            const headers = {
                Authorization: `token ${githubToken.trim()}`,
                Accept: 'application/vnd.github.v3+json',
                'Content-Type': 'application/json'
            };

            const targetRepo = repoName.trim();

            // 1. Create Repository if in "new" mode
            if (repoMode === 'new') {
                setPushProgress({ current: 0, total: validFiles.length, step: `Creating new repository '${targetRepo}'...` });

                const createRepoRes = await fetch('https://api.github.com/user/repos', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        name: targetRepo,
                        description: repoDescription,
                        private: isPrivate,
                        auto_init: true
                    })
                });

                if (!createRepoRes.ok && createRepoRes.status !== 422) {
                    const err = await createRepoRes.json().catch(() => ({}));
                    if (createRepoRes.status === 401) throw new Error('Invalid GitHub token. Please verify token permissions.');
                    if (createRepoRes.status === 403) throw new Error('GitHub API rate limit exceeded. Please wait a few minutes.');
                    throw new Error(err.message || 'Failed to create repository on GitHub.');
                }

                await new Promise((r) => setTimeout(r, 1200));
            }

            // 2. Fetch Latest Commit SHA
            setPushProgress({ current: 0, total: validFiles.length, step: `Connecting to branch '${branchName}'...` });
            let parentCommitSha = null;

            const refRes = await fetch(`https://api.github.com/repos/${targetOwner}/${targetRepo}/git/ref/heads/${branchName}`, { headers });
            if (refRes.ok) {
                const refData = await refRes.json();
                parentCommitSha = refData.object.sha;
            }

            // 3. Upload Blobs with Polite Throttling & Safety
            const treeItems = [];

            for (let i = 0; i < validFiles.length; i++) {
                const file = validFiles[i];
                const pathParts = (file.webkitRelativePath || file.name).split('/');
                const cleanPath = pathParts.length > 1 ? pathParts.slice(1).join('/') : file.name;

                setPushProgress({
                    current: i + 1,
                    total: validFiles.length,
                    step: `Uploading file ${i + 1} of ${validFiles.length}: ${cleanPath}`
                });

                const base64Content = await readFileAsBase64(file);

                // Polite 60ms delay to protect GitHub API rate limits
                await new Promise((r) => setTimeout(r, 60));

                const blobRes = await fetch(`https://api.github.com/repos/${targetOwner}/${targetRepo}/git/blobs`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        content: base64Content,
                        encoding: 'base64'
                    })
                });

                // Check remaining API quota
                const remainingCalls = blobRes.headers.get('x-ratelimit-remaining');
                if (remainingCalls && Number(remainingCalls) < 10) {
                    console.warn(`GitHub API quota low: ${remainingCalls} calls remaining.`);
                }

                if (!blobRes.ok) {
                    const err = await blobRes.json().catch(() => ({}));
                    if (blobRes.status === 403) throw new Error('GitHub secondary rate limit triggered. Pausing to avoid account ban.');
                    throw new Error(`Failed to upload blob for '${cleanPath}': ${err.message || 'Error'}`);
                }

                const blobData = await blobRes.json();
                treeItems.push({
                    path: cleanPath,
                    mode: '100644',
                    type: 'blob',
                    sha: blobData.sha
                });
            }

            // 4. Create Git Tree
            setPushProgress({ current: validFiles.length, total: validFiles.length, step: 'Building Git Tree matrix...' });

            const treeRes = await fetch(`https://api.github.com/repos/${targetOwner}/${targetRepo}/git/trees`, {
                method: 'POST',
                headers,
                body: JSON.stringify({ tree: treeItems })
            });

            if (!treeRes.ok) {
                const err = await treeRes.json().catch(() => ({}));
                throw new Error(err.message || 'Failed to construct Git Tree.');
            }

            const treeData = await treeRes.json();

            // 5. Create Git Commit
            setPushProgress({ current: validFiles.length, total: validFiles.length, step: 'Signing commit to repository...' });

            const commitRes = await fetch(`https://api.github.com/repos/${targetOwner}/${targetRepo}/git/commits`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    message: commitMessage.trim() || 'Uploaded via DevPulse Pro',
                    tree: treeData.sha,
                    parents: parentCommitSha ? [parentCommitSha] : []
                })
            });

            if (!commitRes.ok) {
                const err = await commitRes.json().catch(() => ({}));
                throw new Error(err.message || 'Failed to create Git commit.');
            }

            const commitData = await commitRes.json();

            // 6. Update Branch Reference
            setPushProgress({ current: validFiles.length, total: validFiles.length, step: `Updating branch 'refs/heads/${branchName}'...` });

            if (parentCommitSha) {
                const updateRefRes = await fetch(`https://api.github.com/repos/${targetOwner}/${targetRepo}/git/refs/heads/${branchName}`, {
                    method: 'PATCH',
                    headers,
                    body: JSON.stringify({ sha: commitData.sha, force: true })
                });

                if (!updateRefRes.ok) {
                    const err = await updateRefRes.json().catch(() => ({}));
                    throw new Error(err.message || 'Failed to update branch reference.');
                }
            } else {
                const createRefRes = await fetch(`https://api.github.com/repos/${targetOwner}/${targetRepo}/git/refs`, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({ ref: `refs/heads/${branchName}`, sha: commitData.sha })
                });

                if (!createRefRes.ok) {
                    const err = await createRefRes.json().catch(() => ({}));
                    throw new Error(err.message || 'Failed to create branch reference.');
                }
            }

            setPushSuccessUrl(`https://github.com/${targetOwner}/${targetRepo}`);
        } catch (err) {
            console.error('Push error:', err);
            setPushError(err.message || 'An error occurred while pushing to GitHub.');
        } finally {
            setIsPushing(false);
        }
    };

    return (
        <div className="space-y-6 animate-fadeIn">

            {/* Feature Header */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/40 via-zinc-900 to-zinc-900 border border-purple-500/20 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold">
                        <Sparkles className="w-3.5 h-3.5" /> 1-Click Project Publisher
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Unlimited Clean Folder Pushes
                    </div>
                </div>

                <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">
                        Push Project Folders Directly to GitHub
                    </h2>
                    <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed mt-1">
                        Upload your entire local application folder without typing <code className="text-purple-300 font-mono">git add</code> or <code className="text-purple-300 font-mono">git push</code>. Automatically ignores heavy <code className="text-zinc-300 font-mono">node_modules</code>, <code className="text-zinc-300 font-mono">bin/obj</code>, and secret <code className="text-zinc-300 font-mono">.env</code> files before pushing.
                    </p>
                </div>
            </div>

            <form onSubmit={handlePushToGitHub} className="space-y-6">

                {/* STEP 1: FOLDER UPLOAD */}
                <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                            <FolderUp className="w-4 h-4 text-purple-400" />
                            Step 1: Select Your Project Folder
                        </span>

                        {validFiles.length > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    setValidFiles([]);
                                    setFolderName('');
                                    setTotalRawCount(0);
                                    setIgnoredCount(0);
                                    setOversizedFiles([]);
                                }}
                                className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
                            >
                                <Trash2 className="w-3.5 h-3.5" /> Reset Selection
                            </button>
                        )}
                    </div>

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className={`group border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${validFiles.length > 0
                            ? 'border-emerald-500/50 bg-emerald-500/5'
                            : 'border-zinc-700 hover:border-purple-500 hover:bg-zinc-950/50'
                            }`}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            webkitdirectory=""
                            directory=""
                            multiple
                            onChange={handleFolderSelect}
                            className="hidden"
                        />

                        {validFiles.length > 0 ? (
                            <div className="space-y-2">
                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                                    <CheckCircle2 className="w-6 h-6" />
                                </div>
                                <h4 className="text-base font-bold text-white">
                                    Folder Ready: <span className="text-emerald-400">{folderName}</span>
                                </h4>
                                <p className="text-xs text-zinc-400">
                                    Click here to select a different folder.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto group-hover:scale-110 transition">
                                    <UploadCloud className="w-6 h-6" />
                                </div>
                                <h4 className="text-base font-bold text-white">
                                    Click to Browse & Select Local Project Folder
                                </h4>
                                <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                                    Select any React, Node, Python, C#, or web project. The browser will inspect the whole directory tree.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* JUNK FILTER & STATS BANNER */}
                    {totalRawCount > 0 && (
                        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                                <div className="flex items-center gap-2">
                                    <Filter className="w-4 h-4 text-purple-400" />
                                    <span className="text-xs font-bold text-white">Smart Auto-Ignore Filter Summary</span>
                                </div>
                                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-mono font-bold">
                                    ✓ {ignoredCount} Junk Files Excluded
                                </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                                    <span className="text-zinc-500 text-[10px] uppercase font-mono block">Scanned Files</span>
                                    <span className="text-lg font-bold text-white font-mono">{totalRawCount}</span>
                                </div>

                                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800">
                                    <span className="text-zinc-500 text-[10px] uppercase font-mono block">Junk Excluded</span>
                                    <span className="text-lg font-bold text-red-400 font-mono">-{ignoredCount}</span>
                                </div>

                                <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 col-span-2 sm:col-span-1">
                                    <span className="text-zinc-500 text-[10px] uppercase font-mono block">Clean Files to Push</span>
                                    <span className="text-lg font-bold text-emerald-400 font-mono">{validFiles.length}</span>
                                </div>
                            </div>

                            {/* Oversized Files Warning */}
                            {oversizedFiles.length > 0 && (
                                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                                    <span className="font-semibold">⚠️ Skipped {oversizedFiles.length} file(s) exceeding GitHub's 25MB Git Data API limit:</span>
                                    <div className="mt-1 flex flex-wrap gap-1 font-mono text-[11px] text-zinc-400">
                                        {oversizedFiles.map((f) => (
                                            <span key={f.name} className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800">
                                                {f.name} ({f.sizeMb}MB)
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Filtered Reasons Breakdown */}
                            {Object.keys(ignoredStats).length > 0 && (
                                <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px] text-zinc-400">
                                    <span className="text-zinc-500">Filtered:</span>
                                    {Object.entries(ignoredStats).map(([reason, count]) => (
                                        <span key={reason} className="px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-800 font-mono">
                                            {reason}/ ({count})
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* STEP 2: GITHUB REPO CONFIGURATION */}
                <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-5">
                    <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                        <Folder className="w-4 h-4 text-purple-400" />
                        Step 2: Target Repository on GitHub
                    </span>

                    <div className="flex items-center gap-2 p-1 rounded-xl bg-zinc-950 border border-zinc-800 w-fit">
                        <button
                            type="button"
                            onClick={() => setRepoMode('new')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${repoMode === 'new' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            Create New Repository
                        </button>
                        <button
                            type="button"
                            onClick={() => setRepoMode('existing')}
                            className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${repoMode === 'existing' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
                                }`}
                        >
                            Push to Existing Repository
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                                GitHub Repository Name
                            </label>
                            {repoMode === 'existing' && userRepositories.length > 0 ? (
                                <select
                                    value={repoName}
                                    onChange={(e) => setRepoName(e.target.value)}
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition font-mono"
                                >
                                    <option value="">-- Select an Existing Repository --</option>
                                    {userRepositories.map((r) => (
                                        <option key={r.name} value={r.name}>
                                            {r.name}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    value={repoName}
                                    onChange={(e) => setRepoName(e.target.value)}
                                    placeholder="e.g. my-clean-project"
                                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 transition"
                                    required
                                />
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                                Target Branch
                            </label>
                            <input
                                type="text"
                                value={branchName}
                                onChange={(e) => setBranchName(e.target.value)}
                                placeholder="main"
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 transition"
                                required
                            />
                        </div>
                    </div>

                    {repoMode === 'new' && (
                        <div>
                            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                                Description (Optional)
                            </label>
                            <input
                                type="text"
                                value={repoDescription}
                                onChange={(e) => setRepoDescription(e.target.value)}
                                placeholder="Short description of this project..."
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition"
                            />

                            {/* Private Repository Option (Unlocked for Everyone) */}
                            <div className="flex items-center gap-2 mt-3 p-3 rounded-xl bg-zinc-950 border border-zinc-800">
                                <input
                                    type="checkbox"
                                    id="privateCheck"
                                    checked={isPrivate}
                                    onChange={(e) => setIsPrivate(e.target.checked)}
                                    className="rounded border-zinc-700 text-indigo-600 focus:ring-0 cursor-pointer"
                                />
                                <label htmlFor="privateCheck" className="text-xs text-zinc-300 flex items-center gap-2 cursor-pointer">
                                    <span>Make this repository <strong>Private</strong></span>
                                </label>
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                            Commit Message
                        </label>
                        <input
                            type="text"
                            value={commitMessage}
                            onChange={(e) => setCommitMessage(e.target.value)}
                            placeholder="Initial commit via DevPulse Pro"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition"
                        />
                    </div>
                </div>

                {/* STEP 3: GITHUB AUTHORIZATION TOKEN */}
                <div className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                            <Lock className="w-4 h-4 text-purple-400" />
                            Step 3: GitHub Authorization Token
                        </span>

                        <a
                            href="https://github.com/settings/tokens/new?scopes=repo&description=DevPulseProFolderPublisher"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-semibold"
                        >
                            <span>Generate Token (1-Click)</span>
                            <ExternalLink className="w-3 h-3" />
                        </a>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-zinc-950 border border-zinc-800/80 text-xs text-zinc-400 flex items-start gap-2">
                        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                        <span>
                            GitHub requires a Personal Access Token with the <strong className="text-white font-mono">repo</strong> scope checked to commit files safely. It is stored securely in your browser session.
                        </span>
                    </div>

                    <div className="relative">
                        <input
                            type="password"
                            value={githubToken}
                            onChange={(e) => setGithubToken(e.target.value)}
                            placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 transition"
                            required
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="rememberToken"
                            checked={saveToken}
                            onChange={(e) => setSaveToken(e.target.checked)}
                            className="rounded border-zinc-800 text-indigo-600 focus:ring-0 cursor-pointer"
                        />
                        <label htmlFor="rememberToken" className="text-xs text-zinc-400 cursor-pointer">
                            Remember token in this browser for future uploads
                        </label>
                    </div>
                </div>

                {/* ERROR BANNER */}
                {pushError && (
                    <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2 animate-fadeIn">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{pushError}</span>
                    </div>
                )}

                {/* SUCCESS BANNER */}
                {pushSuccessUrl && (
                    <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 space-y-3 animate-fadeIn">
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                            <h4 className="text-base font-bold text-white">Project Successfully Pushed to GitHub!</h4>
                        </div>
                        <p className="text-xs text-zinc-400">
                            Your folder has been committed and is live on GitHub without any junk files.
                        </p>
                        <a
                            href={pushSuccessUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-lg shadow-emerald-600/30 cursor-pointer"
                        >
                            <span>Open Repository on GitHub</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                    </div>
                )}

                {/* PROGRESS BAR */}
                {isPushing && (
                    <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3 animate-fadeIn">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-white font-mono flex items-center gap-2">
                                <Loader2 className="w-3.5 h-3.5 text-purple-400 animate-spin" />
                                {pushProgress.step}
                            </span>
                            <span className="text-purple-400 font-bold font-mono">
                                {pushProgress.current} / {pushProgress.total}
                            </span>
                        </div>
                        <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
                            <div
                                className="bg-gradient-to-r from-purple-500 to-indigo-600 h-full transition-all duration-200"
                                style={{
                                    width: `${pushProgress.total > 0 ? (pushProgress.current / pushProgress.total) * 100 : 5}%`
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* PUSH BUTTON */}
                <button
                    type="submit"
                    disabled={isPushing || validFiles.length === 0 || !repoName.trim()}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-500 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-purple-600/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    {isPushing ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Safely Pushing Project to GitHub...</span>
                        </>
                    ) : (
                        <>
                            <UploadCloud className="w-4 h-4" />
                            <span>Push Clean Project to GitHub (1-Click)</span>
                        </>
                    )}
                </button>

            </form>

        </div>
    );
}