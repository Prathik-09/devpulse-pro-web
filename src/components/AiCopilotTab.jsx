import  { useState } from 'react';
import {
    Sparkles,
    Copy,
    Check,
    Loader2,
    BrainCircuit,
    Target,
    // Send,
    ListChecks,
    MessageSquare,
    Bot,
    Zap,
    TrendingUp
} from 'lucide-react';

export default function AiCopilotTab({ user }) {
    // --- 1. Daily Standup State ---
    const [developerName, setDeveloperName] = useState(user?.username || 'Developer');
    const [commitsInput, setCommitsInput] = useState(
        'feat(auth): implement JWT token persistence\nfeat(github): add bot exclusion filter\nfeat(study): build study journal timeline'
    );
    const [leetCodeSolved, setLeetCodeSolved] = useState(2);
    const [studyHours, setStudyHours] = useState(2.0);
    const [currentFocus, setCurrentFocus] = useState('Full-Stack SaaS Architecture & AI Copilot');
    const [tone, setTone] = useState('Professional');

    const [standupResult, setStandupResult] = useState(null);
    const [loadingStandup, setLoadingStandup] = useState(false);
    const [copied, setCopied] = useState(false);

    // --- 2. Recommendation State ---
    const [easyCount, setEasyCount] = useState(40);
    const [mediumCount, setMediumCount] = useState(65);
    const [hardCount, setHardCount] = useState(10);
    const [targetGoal, setTargetGoal] = useState('FAANG Interview Prep');

    const [recResult, setRecResult] = useState(null);
    const [loadingRec, setLoadingRec] = useState(false);

    // --- Generate Daily Standup ---
    const handleGenerateStandup = async (e) => {
        e?.preventDefault();
        setLoadingStandup(true);

        const commitsArray = commitsInput
            .split('\n')
            .map((c) => c.trim())
            .filter(Boolean);

        try {
            const res = await fetch('/api/ai/daily-standup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    developerName,
                    recentCommits: commitsArray,
                    leetCodeProblemsSolved: parseInt(leetCodeSolved, 10) || 0,
                    studyHours: parseFloat(studyHours) || 0,
                    currentFocus,
                    tone
                })
            });

            if (res.ok) {
                const data = await res.json();
                setStandupResult(data);
            }
        } catch (err) {
            console.error('Failed to generate standup', err);
        } finally {
            setLoadingStandup(false);
        }
    };

    // --- Copy Standup Markdown to Clipboard ---
    const handleCopy = () => {
        if (!standupResult?.standupMarkdown) return;
        navigator.clipboard.writeText(standupResult.standupMarkdown);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // --- Generate Algorithmic Recommendations ---
    const handleGenerateRecommendations = async (e) => {
        e?.preventDefault();
        setLoadingRec(true);

        try {
            const res = await fetch('/api/ai/recommendations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    easySolved: parseInt(easyCount, 10) || 0,
                    mediumSolved: parseInt(mediumCount, 10) || 0,
                    hardSolved: parseInt(hardCount, 10) || 0,
                    targetGoal
                })
            });

            if (res.ok) {
                const data = await res.json();
                setRecResult(data);
            }
        } catch (err) {
            console.error('Failed to generate recommendations', err);
        } finally {
            setLoadingRec(false);
        }
    };

    return (
        <div className="space-y-10 animate-fadeIn">

            {/* Header */}
            <div className="border-b border-zinc-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
                        <Sparkles className="w-6 h-6 text-indigo-400" />
                        AI Developer Copilot
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                        Synthesize your commits, algorithms, and study notes into 1-click team standups and targeted skill roadmaps.
                    </p>
                </div>

                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold self-start sm:self-auto">
                    <Zap className="w-3.5 h-3.5" /> AI Engine Active
                </div>
            </div>

            {/* FEATURE 1: Daily Standup Generator */}
            <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-xl space-y-6">
                <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-indigo-400" />
                        Automated Daily Standup Generator (Slack / Teams Ready)
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                        Summarizes your engineering progress into a structured, executive-ready update.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Input Form */}
                    <form onSubmit={handleGenerateStandup} className="space-y-4">

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1">Developer Name</label>
                                <input
                                    type="text"
                                    required
                                    value={developerName}
                                    onChange={(e) => setDeveloperName(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white focus:outline-none focus:border-indigo-500 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1">Update Tone</label>
                                <select
                                    value={tone}
                                    onChange={(e) => setTone(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white focus:outline-none focus:border-indigo-500 transition"
                                >
                                    <option value="Professional">Professional (Executive)</option>
                                    <option value="Concise">Concise (Bullet Points)</option>
                                    <option value="Casual">Casual (Agile Pod)</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1">
                                Recent Commits (One per line)
                            </label>
                            <textarea
                                rows={3}
                                value={commitsInput}
                                onChange={(e) => setCommitsInput(e.target.value)}
                                placeholder="Paste recent git commits..."
                                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-zinc-300 font-mono focus:outline-none focus:border-indigo-500 transition"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1">DSA Solved Today</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={leetCodeSolved}
                                    onChange={(e) => setLeetCodeSolved(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-zinc-300 mb-1">Study Hours</label>
                                <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    value={studyHours}
                                    onChange={(e) => setStudyHours(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 transition"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1">Today's Primary Focus</label>
                            <input
                                type="text"
                                value={currentFocus}
                                onChange={(e) => setCurrentFocus(e.target.value)}
                                placeholder="e.g. Optimizing database indexing and socket connections"
                                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white focus:outline-none focus:border-indigo-500 transition"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loadingStandup}
                            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/25 disabled:opacity-50"
                        >
                            {loadingStandup ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                            {loadingStandup ? 'Synthesizing Update...' : 'Generate Daily Standup'}
                        </button>
                    </form>

                    {/* Standup Result Preview */}
                    <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                                <span className="text-xs font-semibold text-zinc-300">Generated Slack / Teams Output</span>
                                {standupResult && (
                                    <button
                                        onClick={handleCopy}
                                        className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 transition cursor-pointer"
                                    >
                                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                        {copied ? 'Copied to Clipboard!' : 'Copy'}
                                    </button>
                                )}
                            </div>

                            {standupResult ? (
                                <div className="mt-4 space-y-4">
                                    <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800/80 text-xs font-mono text-zinc-300 whitespace-pre-wrap leading-relaxed">
                                        {standupResult.standupMarkdown}
                                    </div>

                                    <div className="pt-2">
                                        <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Suggested Next Actions</span>
                                        <ul className="mt-1.5 space-y-1">
                                            {standupResult.suggestedNextActions?.map((action, idx) => (
                                                <li key={idx} className="text-xs text-zinc-400 flex items-center gap-2">
                                                    <Check className="w-3 h-3 text-indigo-400 shrink-0" />
                                                    <span>{action}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            ) : (
                                <div className="py-20 text-center text-zinc-500 text-xs space-y-2">
                                    <Bot className="w-8 h-8 text-zinc-600 mx-auto" />
                                    <p>Click "Generate Daily Standup" to synthesize your activities into a ready-to-post message.</p>
                                </div>
                            )}
                        </div>

                        {standupResult && (
                            <div className="pt-3 border-t border-zinc-800/80 text-[11px] text-zinc-500 font-mono">
                                Metrics: {standupResult.summaryMetrics}
                            </div>
                        )}
                    </div>

                </div>
            </div>

            {/* FEATURE 2: Algorithmic Weak-Topic Recommender */}
            <div className="p-6 rounded-2xl bg-zinc-900/80 border border-zinc-800 shadow-xl space-y-6">
                <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <BrainCircuit className="w-4 h-4 text-purple-400" />
                        Algorithmic Competence & Interview Recommender
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                        Analyzes your LeetCode difficulty ratio and designs a targeted problem-solving curriculum.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Inputs */}
                    <form onSubmit={handleGenerateRecommendations} className="space-y-4">
                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-medium text-emerald-400 mb-1">Easy Solved</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={easyCount}
                                    onChange={(e) => setEasyCount(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white font-mono focus:outline-none focus:border-emerald-500 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-amber-400 mb-1">Medium Solved</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={mediumCount}
                                    onChange={(e) => setMediumCount(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white font-mono focus:outline-none focus:border-amber-500 transition"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-rose-400 mb-1">Hard Solved</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={hardCount}
                                    onChange={(e) => setHardCount(e.target.value)}
                                    className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white font-mono focus:outline-none focus:border-rose-500 transition"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-300 mb-1">Target Engineering Goal</label>
                            <select
                                value={targetGoal}
                                onChange={(e) => setTargetGoal(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white focus:outline-none focus:border-purple-500 transition"
                            >
                                <option value="FAANG Interview Prep">FAANG / Tier-1 Interview Prep</option>
                                <option value="Master Dynamic Programming">Master Dynamic Programming</option>
                                <option value="Full-Stack Engineering Mastery">Full-Stack Engineering Mastery</option>
                                <option value="System Design & Concurrency">System Design & Concurrency</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={loadingRec}
                            className="w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-600/25 disabled:opacity-50"
                        >
                            {loadingRec ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
                            {loadingRec ? 'Evaluating Difficulty Ratio...' : 'Generate AI Recommendations'}
                        </button>
                    </form>

                    {/* Recommendations Result Card */}
                    <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800">
                        {recResult ? (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                                    <span className="text-xs text-zinc-400">Assessed Skill Tier</span>
                                    <span className="px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold">
                                        ★ {recResult.skillTier}
                                    </span>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold text-zinc-200">Recommended Topic Patterns</span>
                                    <div className="mt-2 space-y-1.5">
                                        {recResult.recommendedFocusTopics?.map((topic, idx) => (
                                            <div key={idx} className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 flex items-center gap-2">
                                                <TrendingUp className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                                                <span>{topic}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <span className="text-xs font-semibold text-zinc-200">Strategic Action Plan</span>
                                    <ul className="mt-2 space-y-1.5">
                                        {recResult.actionPlan?.map((item, idx) => (
                                            <li key={idx} className="text-xs text-zinc-400 flex items-start gap-2 bg-zinc-900/60 p-2.5 rounded-lg border border-zinc-800/60">
                                                <ListChecks className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ) : (
                            <div className="py-16 text-center text-zinc-500 text-xs space-y-2">
                                <BrainCircuit className="w-8 h-8 text-zinc-600 mx-auto" />
                                <p>Click "Generate AI Recommendations" to analyze your problem distribution and reveal your tailored curriculum.</p>
                            </div>
                        )}
                    </div>

                </div>
            </div>

        </div>
    );
}