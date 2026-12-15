import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    BookOpen,
    Clock,
    Plus,
    Trash2,
    Loader2,
    Flame,
    TrendingUp,
    FileText,
    Play,
    Pause,
    RotateCcw,
    Search,
    Share2,
    Check,
    Target,
    Sparkles
} from 'lucide-react';

// Domain Categories with Color Accents
const CATEGORIES = [
    { id: 'DSA', label: 'DSA & Algorithms', color: 'border-amber-500/30 bg-amber-500/10 text-amber-300' },
    { id: 'SysDesign', label: 'System Design', color: 'border-purple-500/30 bg-purple-500/10 text-purple-300' },
    { id: 'Backend', label: 'Backend & APIs', color: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' },
    { id: 'Frontend', label: 'Frontend & UI', color: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300' },
    { id: 'DevOps', label: 'DevOps & Cloud', color: 'border-sky-500/30 bg-sky-500/10 text-sky-300' },
    { id: 'Security', label: 'Security & Bounties', color: 'border-red-500/30 bg-red-500/10 text-red-300' }
];

export default function StudyTab() {
    const { user } = useAuth();
    const userId = user?.id;

    // Form State
    const [selectedCategory, setSelectedCategory] = useState('DSA');
    const [topic, setTopic] = useState('');
    const [notes, setNotes] = useState('');
    const [durationMinutes, setDurationMinutes] = useState(45);
    const [submitting, setSubmitting] = useState(false);

    // Data State (loading is initialized without synchronous setState)
    const [logs, setLogs] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(user?.id));

    // Search & Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('ALL');
    const [copiedLogId, setCopiedLogId] = useState(null);

    // Live Pomodoro / Deep Work Stopwatch State
    const [timerActive, setTimerActive] = useState(false);
    const [timerSeconds, setTimerSeconds] = useState(25 * 60); // 25m Pomodoro default
    const [timerMode, setTimerMode] = useState('pomodoro'); // 'pomodoro' | 'stopwatch'

    // Reusable Data Fetcher (Used by submit and delete handlers)
    const reloadData = async () => {
        if (!userId) return;
        try {
            const [logsRes, summaryRes] = await Promise.all([
                fetch(`/api/study/user/${userId}`),
                fetch(`/api/study/user/${userId}/summary`)
            ]);
            if (logsRes.ok) setLogs(await logsRes.json());
            if (summaryRes.ok) setSummary(await summaryRes.json());
        } catch (err) {
            console.error('Failed to reload study logs', err);
        }
    };

    // React 19 Initial Data Load
    useEffect(() => {
        if (!userId) return;

        let isMounted = true;

        async function fetchInitialData() {
            try {
                const [logsRes, summaryRes] = await Promise.all([
                    fetch(`/api/study/user/${userId}`),
                    fetch(`/api/study/user/${userId}/summary`)
                ]);

                if (isMounted) {
                    if (logsRes.ok) setLogs(await logsRes.json());
                    if (summaryRes.ok) setSummary(await summaryRes.json());
                }
            } catch (err) {
                console.error('Failed to load study logs', err);
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        fetchInitialData();

        return () => {
            isMounted = false;
        };
    }, [userId]);

    // Live Timer Engine (Pure state updater)
    useEffect(() => {
        if (!timerActive) return;

        const intervalId = setInterval(() => {
            setTimerSeconds((prev) => {
                if (timerMode === 'pomodoro') {
                    return prev > 0 ? prev - 1 : 0;
                }
                return prev + 1;
            });
        }, 1000);

        return () => clearInterval(intervalId);
    }, [timerActive, timerMode]);

    // Handle Pomodoro Completion Cleanly Outside State Updater
    useEffect(() => {
        if (timerActive && timerMode === 'pomodoro' && timerSeconds === 0) {
            const timeoutId = setTimeout(() => {
                setTimerActive(false);
                setDurationMinutes(25);
                alert('🎉 Pomodoro Session Complete! Time to record your learnings.');
            }, 0);
            return () => clearTimeout(timeoutId);
        }
    }, [timerActive, timerMode, timerSeconds]);

    const formatTimerDisplay = (totalSec) => {
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    const handleApplyTimerToForm = () => {
        const elapsedMins = timerMode === 'pomodoro'
            ? Math.max(1, Math.round((25 * 60 - timerSeconds) / 60))
            : Math.max(1, Math.round(timerSeconds / 60));
        setDurationMinutes(elapsedMins);
        setTimerActive(false);
    };

    // Calculate Weekly Target from user profile preference (default 10h)
    const weeklyGoalHours = user?.targetDailyStudyMinutes
        ? Math.round(((user.targetDailyStudyMinutes * 7) / 60) * 10) / 10
        : 10;
    const currentHours = summary?.totalHours || 0;
    const goalPercentage = Math.min(100, Math.round((currentHours / weeklyGoalHours) * 100));

    // Handle New Log Submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!topic.trim() || durationMinutes <= 0 || !userId) return;

        setSubmitting(true);
        const fullTopic = `[${selectedCategory}] ${topic.trim()}`;

        try {
            const res = await fetch('/api/study/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: userId,
                    topic: fullTopic,
                    notes: notes.trim(),
                    durationMinutes: parseInt(durationMinutes, 10)
                })
            });

            if (res.ok) {
                setTopic('');
                setNotes('');
                setDurationMinutes(45);
                await reloadData();
            }
        } catch (err) {
            console.error('Failed to log study session', err);
        } finally {
            setSubmitting(false);
        }
    };

    // Handle Deleting a Log
    const handleDelete = async (logId) => {
        try {
            const res = await fetch(`/api/study/${logId}`, { method: 'DELETE' });
            if (res.ok) {
                setLogs((prev) => prev.filter((l) => l.id !== logId));
                if (userId) {
                    const summaryRes = await fetch(`/api/study/user/${userId}/summary`);
                    if (summaryRes.ok) setSummary(await summaryRes.json());
                }
            }
        } catch (err) {
            console.error('Failed to delete study log', err);
        }
    };

    // Share / Copy as Markdown
    const handleCopyLog = (log) => {
        const snippet = `📚 DevPulse Study Log: ${log.topic} (${log.durationMinutes} mins)\n\n💡 Key Learnings:\n${log.notes || 'No notes added'}\n\n#DevPulse #ContinuousLearning`;
        navigator.clipboard.writeText(snippet);
        setCopiedLogId(log.id);
        setTimeout(() => setCopiedLogId(null), 2000);
    };

    // Filtered & Searched Logs
    const filteredLogs = useMemo(() => {
        return logs.filter((log) => {
            const matchesSearch =
                log.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (log.notes && log.notes.toLowerCase().includes(searchQuery.toLowerCase()));

            const matchesCategory =
                activeFilter === 'ALL' || log.topic.startsWith(`[${activeFilter}]`);

            return matchesSearch && matchesCategory;
        });
    }, [logs, searchQuery, activeFilter]);

    return (
        <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto">

            {/* Header */}
            <div className="border-b border-zinc-800 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
                        <BookOpen className="w-6 h-6 text-emerald-400" />
                        Engineering Study Journal & Matrix
                    </h2>
                    <p className="text-xs text-zinc-400 mt-1">
                        Track deep work, retain "Today I Learned" insights, and build proof of your deliberate technical practice.
                    </p>
                </div>

                {summary && (
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold self-start sm:self-auto font-mono">
                        <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                        {summary.totalSessions} Sessions Logged
                    </div>
                )}
            </div>

            {/* Summary & Goal Progress Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Metric 1: Total Hours */}
                <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-sm relative overflow-hidden">
                    <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" /> Total Study Hours
                    </span>
                    <div className="text-2xl font-extrabold text-emerald-400 mt-1 font-mono">
                        {summary ? `${summary.totalHours} hrs` : '0 hrs'}
                    </div>
                    <span className="text-[11px] text-zinc-500 mt-0.5 block">
                        {summary ? `${summary.totalMinutes} total minutes logged` : 'Start your first session below'}
                    </span>
                </div>

                {/* Metric 2: Weekly Goal Progress */}
                <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                            <Target className="w-3.5 h-3.5 text-indigo-400" /> Weekly Goal ({weeklyGoalHours}h)
                        </span>
                        <span className="text-xs font-bold text-indigo-300 font-mono">{goalPercentage}%</span>
                    </div>
                    <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden mt-2.5 border border-zinc-800">
                        <div
                            className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                            style={{ width: `${goalPercentage}%` }}
                        />
                    </div>
                    <span className="text-[11px] text-zinc-500 mt-2 block font-mono">
                        {currentHours}h of {weeklyGoalHours}h completed this week
                    </span>
                </div>

                {/* Metric 3: Average Session */}
                <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-sm">
                    <span className="text-xs text-zinc-400 flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-purple-400" /> Average Focus Block
                    </span>
                    <div className="text-2xl font-extrabold text-white mt-1 font-mono">
                        {summary && summary.totalSessions > 0
                            ? `${Math.round(summary.totalMinutes / summary.totalSessions)} mins`
                            : '0 mins'}
                    </div>
                    <span className="text-[11px] text-zinc-500 mt-0.5 block">Deliberate practice duration</span>
                </div>
            </div>

            {/* LIVE DEEP WORK & POMODORO TIMER BAR */}
            <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-zinc-900 via-indigo-950/20 to-zinc-900 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                        <Sparkles className="w-5 h-5 animate-spin-slow" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            Deep Work Focus Timer
                            <button
                                type="button"
                                onClick={() => {
                                    setTimerActive(false);
                                    const nextMode = timerMode === 'pomodoro' ? 'stopwatch' : 'pomodoro';
                                    setTimerMode(nextMode);
                                    setTimerSeconds(nextMode === 'pomodoro' ? 25 * 60 : 0);
                                }}
                                className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition cursor-pointer border border-zinc-700/60"
                                title="Click to switch mode"
                            >
                                {timerMode === 'pomodoro' ? '⏱️ Switch to Stopwatch' : '🍅 Switch to 25m Pomodoro'}
                            </button>
                        </h4>
                        <p className="text-xs text-zinc-400">Run a focused study block, then 1-click apply elapsed time to your log.</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Time Counter */}
                    <div className="text-3xl font-extrabold text-white font-mono bg-zinc-950/80 px-4 py-1.5 rounded-2xl border border-zinc-800">
                        {formatTimerDisplay(timerSeconds)}
                    </div>

                    {/* Start / Pause Button */}
                    <button
                        type="button"
                        onClick={() => setTimerActive(!timerActive)}
                        className={`p-2.5 rounded-xl transition cursor-pointer flex items-center justify-center ${timerActive
                            ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                            }`}
                        title={timerActive ? 'Pause' : 'Start Focus'}
                    >
                        {timerActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>

                    {/* Reset Button */}
                    <button
                        type="button"
                        onClick={() => {
                            setTimerActive(false);
                            setTimerSeconds(timerMode === 'pomodoro' ? 25 * 60 : 0);
                        }}
                        className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition cursor-pointer"
                        title="Reset"
                    >
                        <RotateCcw className="w-4 h-4" />
                    </button>

                    {/* Apply to Form */}
                    <button
                        type="button"
                        onClick={handleApplyTimerToForm}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition cursor-pointer shadow-md"
                    >
                        Apply to Form
                    </button>
                </div>
            </div>

            {/* CREATE STUDY SESSION FORM */}
            <form onSubmit={handleSubmit} className="p-6 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-xl space-y-5">
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                    <div className="flex items-center gap-2">
                        <Plus className="w-4 h-4 text-emerald-400" />
                        <h3 className="text-sm font-bold text-white">Record Technical Learning Session</h3>
                    </div>
                    <span className="text-[11px] text-zinc-500">Pick a domain badge & save insights</span>
                </div>

                {/* Domain Selector Pills */}
                <div>
                    <label className="block text-xs font-medium text-zinc-400 mb-2">Technical Discipline / Domain:</label>
                    <div className="flex flex-wrap gap-2">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer ${selectedCategory === cat.id
                                    ? `${cat.color} font-bold shadow-sm scale-105`
                                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white'
                                    }`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">Topic / Concept Covered</label>
                        <input
                            type="text"
                            required
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="e.g. Dynamic Programming (0/1 Knapsack) or Redis Pub/Sub Architecture"
                            className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">Duration (Minutes)</label>
                        <input
                            type="number"
                            min="5"
                            max="720"
                            required
                            value={durationMinutes}
                            onChange={(e) => setDurationMinutes(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white focus:outline-none focus:border-emerald-500 transition font-mono"
                        />
                    </div>
                </div>

                {/* Key Insights Textarea */}
                <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Key Learnings & Retained Insights ("Today I Learned")
                    </label>
                    <textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Core breakthroughs, algorithm time complexity, trade-offs, or hurdles solved..."
                        className="w-full px-4 py-2.5 rounded-xl bg-zinc-950 border border-zinc-700 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition leading-relaxed"
                    />
                </div>

                <div className="flex justify-end pt-1">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
                    >
                        {submitting ? <Loader2 className="w-4 h-4 animate-spin text-zinc-950" /> : <Plus className="w-4 h-4" />}
                        <span>Save Learning Entry</span>
                    </button>
                </div>
            </form>

            {/* TIMELINE OF LOGS WITH SEARCH & FILTER */}
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <FileText className="w-4 h-4 text-emerald-400" />
                        Session History ({filteredLogs.length})
                    </h3>

                    {/* Search & Domain Filter Bar */}
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search concepts..."
                                className="pl-8 pr-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition w-44 sm:w-56"
                            />
                        </div>

                        <select
                            value={activeFilter}
                            onChange={(e) => setActiveFilter(e.target.value)}
                            className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 focus:outline-none cursor-pointer"
                        >
                            <option value="ALL">All Domains</option>
                            {CATEGORIES.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="p-12 text-center bg-zinc-900 border border-zinc-800 rounded-3xl">
                        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin mx-auto mb-2" />
                        <p className="text-xs text-zinc-400">Loading your learning history...</p>
                    </div>
                ) : filteredLogs.length === 0 ? (
                    <div className="p-12 text-center bg-zinc-900/60 border border-zinc-800 rounded-3xl">
                        <BookOpen className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                        <h4 className="text-sm font-semibold text-white">No matching study sessions</h4>
                        <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
                            {searchQuery ? 'Try clearing your search query.' : 'Record your first study session above!'}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {filteredLogs.map((log) => {
                            const tagMatch = log.topic.match(/^\[(.*?)\]\s*(.*)$/);
                            const categoryTag = tagMatch ? tagMatch[1] : null;
                            const cleanTopic = tagMatch ? tagMatch[2] : log.topic;
                            const categoryConfig = CATEGORIES.find((c) => c.id === categoryTag);

                            return (
                                <div
                                    key={log.id}
                                    className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-start justify-between gap-4 shadow-sm hover:border-zinc-700 transition group"
                                >
                                    <div className="space-y-2 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {categoryConfig && (
                                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${categoryConfig.color}`}>
                                                    {categoryConfig.label}
                                                </span>
                                            )}
                                            <h4 className="text-sm font-bold text-white">{cleanTopic}</h4>
                                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold font-mono">
                                                {log.durationMinutes} mins ({log.durationHours || (log.durationMinutes / 60).toFixed(1)} hrs)
                                            </span>
                                        </div>

                                        {log.notes && (
                                            <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-wrap bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80">
                                                {log.notes}
                                            </p>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <button
                                            onClick={() => handleCopyLog(log)}
                                            className="text-zinc-500 hover:text-indigo-400 transition p-1.5 rounded-lg hover:bg-zinc-800 cursor-pointer"
                                            title="Copy as Markdown / Social TIL"
                                        >
                                            {copiedLogId === log.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                                        </button>

                                        <button
                                            onClick={() => handleDelete(log.id)}
                                            className="text-zinc-500 hover:text-red-400 transition p-1.5 rounded-lg hover:bg-zinc-800 cursor-pointer"
                                            title="Delete entry"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

        </div>
    );
}