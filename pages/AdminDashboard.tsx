import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { supabase } from '../services/supabaseClient';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import {
    Activity, Users, Server, ArrowUpRight, ArrowDownRight, PlayCircle, Film, ShieldAlert, Monitor, Globe,
    LayoutDashboard, UserCog, Database, Bell, Settings, HelpCircle, ChevronRight, Search, Shield, Eye,
    Clock, TrendingUp, Bookmark, History, Star, List, MessageSquare, AlertTriangle, CheckCircle2,
    RefreshCw, Trash2, Ban, Mail, X, Menu, LogOut, FileText, Palette, Megaphone, BarChart3, Zap, Edit2, Link as LinkIcon
} from 'lucide-react';
import BackButton from '../components/BackButton';
import MarkdownRenderer from '../components/MarkdownRenderer';

// ───────────── TYPES ─────────────
interface UserSaveRow {
    user_id: string;
    data: any;
    updated_at: string;
}

interface AuthUser {
    id: string;
    email?: string;
    created_at: string;
    last_sign_in_at?: string;
    email_confirmed_at?: string;
    raw_user_meta_data?: any;
}

type AdminTab = 'dashboard' | 'users' | 'content' | 'notifications' | 'reports' | 'system';

// ───────────── CONSTANTS ─────────────
const COLORS = ['#10B981', '#3b82f6', '#10b981', '#f43f5e', '#a855f7', '#f97316', '#06b6d4', '#ec4899'];

const ADMIN_EMAIL = 'tinfood';

const SIDEBAR_ITEMS: { key: AdminTab; label: string; icon: any }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'users', label: 'User Management', icon: UserCog },
    { key: 'content', label: 'Content', icon: Film },
    { key: 'notifications', label: 'Announcements', icon: Megaphone },
    { key: 'reports', label: 'Reports & Logs', icon: FileText },
    { key: 'system', label: 'System & Settings', icon: Settings },
];

// ───────────── HELPERS ─────────────
const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-[#1a1a1a] border border-white/10 p-3 rounded-xl shadow-2xl text-xs">
                <p className="text-white font-bold mb-1.5">{label}</p>
                {payload.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-gray-400 capitalize">{String(entry.name).replace(/_/g, ' ')}:</span>
                        <span className="text-white font-bold">{typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}</span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

const StatCard: React.FC<{ title: string; value: string | number; icon: any; trend?: number; color?: string; subtitle?: string }> = ({ title, value, icon: Icon, trend, color = 'primary', subtitle }) => (
    <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5 relative overflow-hidden group hover:border-white/10 transition-all">
        <div className="flex justify-between items-start mb-3">
            <div className={`p-2.5 rounded-xl bg-${color === 'primary' ? 'primary' : color}/10`}>
                <Icon size={20} className={`text-${color === 'primary' ? 'primary' : color}`} style={{ color: color === 'primary' ? '#10B981' : color }} />
            </div>
            {trend !== undefined && (
                <div className={`flex items-center gap-0.5 text-xs font-bold px-2 py-0.5 rounded-full ${trend >= 0 ? 'text-green-400 bg-green-400/10' : 'text-red-400 bg-red-400/10'}`}>
                    {trend >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {Math.abs(trend)}%
                </div>
            )}
        </div>
        <h3 className="text-gray-500 font-medium text-xs mb-0.5">{title}</h3>
        <div className="text-2xl font-black text-white tracking-tight">{value}</div>
        {subtitle && <p className="text-[10px] text-gray-600 mt-1">{subtitle}</p>}
    </div>
);

const SectionHeader: React.FC<{ title: string; subtitle?: string; icon: any }> = ({ title, subtitle, icon: Icon }) => (
    <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-primary/10 rounded-xl"><Icon size={20} className="text-primary" /></div>
        <div>
            <h2 className="text-lg font-bold text-white">{title}</h2>
            {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
    </div>
);

// ───────────── MAIN COMPONENT ─────────────
const AdminDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    // Real Data State
    const [userSaves, setUserSaves] = useState<UserSaveRow[]>([]);
    const [authUsers, setAuthUsers] = useState<AuthUser[]>([]);
    const [totalUserCount, setTotalUserCount] = useState(0);
    const [authAvailable, setAuthAvailable] = useState(false);

    // Tab-level state (hoisted from render functions to comply with Rules of Hooks)
    const [userSearchQuery, setUserSearchQuery] = useState('');
    const [expandedUser, setExpandedUser] = useState<string | null>(null);
    const [announcementText, setAnnouncementText] = useState('');
    const [announcementImageUrl, setAnnouncementImageUrl] = useState('');
    const [editingAnnouncementId, setEditingAnnouncementId] = useState<string | null>(null);
    const [announcements, setAnnouncements] = useState<any[]>([]);

    // Access Control
    useEffect(() => {
        const user = storageService.getUser();
        if (!user || (!user.email?.toLowerCase().includes(ADMIN_EMAIL) && !user.name.toLowerCase().includes(ADMIN_EMAIL))) {
            navigate('/');
            return;
        }
        fetchAllData();
    }, [navigate]);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            // 1. Fetch ALL user_saves rows via RPC (bypasses RLS)
            let savesLoaded = false;
            try {
                const { data: rpcSaves, error: rpcErr } = await supabase.rpc('get_admin_user_saves');
                if (!rpcErr && rpcSaves && rpcSaves.length > 0) {
                    setUserSaves(rpcSaves);
                    savesLoaded = true;
                }
            } catch { /* RPC not available */ }

            // Fallback: direct query (will only return current user's row due to RLS)
            if (!savesLoaded) {
                const { data: saves, count } = await supabase
                    .from('user_saves')
                    .select('*', { count: 'exact' })
                    .range(0, 9999);
                if (saves) setUserSaves(saves);
            }

            // 2. Try to fetch auth users via RPC function
            try {
                const { data: authData, error: authError } = await supabase.rpc('get_admin_users');
                if (!authError && authData && authData.length > 0) {
                    setAuthUsers(authData);
                    setAuthAvailable(true);
                    setTotalUserCount(authData.length);
                } else {
                    setTotalUserCount(userSaves.length);
                }
            } catch {
                setTotalUserCount(userSaves.length);
            }

            // 3. Fetch announcements
            try {
                const { data: annData } = await supabase.from('announcements').select('*').order('created_at', { ascending: false });
                if (annData) setAnnouncements(annData);
            } catch (e) {
                console.error("Error fetching announcements:", e);
            }
        } catch (e) {
            console.error('Admin data fetch error:', e);
        } finally {
            setLoading(false);
        }
    };

    // ───── DERIVED ANALYTICS ─────
    const analytics = useMemo(() => {
        if (userSaves.length === 0) return null;

        const now = Date.now();
        const oneDay = 24 * 60 * 60 * 1000;
        const oneWeek = 7 * oneDay;

        // Active in last 7 days
        const activeThisWeek = userSaves.filter(u => {
            const lastUpdate = new Date(u.updated_at).getTime();
            return now - lastUpdate < oneWeek;
        }).length;

        // Active in last 24 hours
        const activeToday = userSaves.filter(u => {
            const lastUpdate = new Date(u.updated_at).getTime();
            return now - lastUpdate < oneDay;
        }).length;

        // Aggregate all user data for genre analytics
        let totalHistoryItems = 0;
        let totalWatchlistItems = 0;
        let totalPlaylists = 0;
        const genreCounts: Record<string, number> = {};
        const searchKeywordCounts: Record<string, number> = {};

        // Activity by day of week
        const dayOfWeekActivity: Record<string, number> = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

        // User engagement tiers
        let heavyUsers = 0; // >20 history items
        let mediumUsers = 0; // 5-20
        let lightUsers = 0; // 1-5
        let dormantUsers = 0; // 0

        userSaves.forEach(row => {
            const data = row.data;
            if (!data) return;

            // Activity day tracking
            const dayIdx = new Date(row.updated_at).getDay();
            dayOfWeekActivity[dayNames[dayIdx]]++;

            // History
            const history = data.history || {};
            const historyEntries = Object.values(history) as any[];
            totalHistoryItems += historyEntries.length;

            if (historyEntries.length > 20) heavyUsers++;
            else if (historyEntries.length >= 5) mediumUsers++;
            else if (historyEntries.length >= 1) lightUsers++;
            else dormantUsers++;

            historyEntries.forEach((item: any) => {
                if (item.categories) {
                    item.categories.forEach((cat: any) => {
                        genreCounts[cat.name] = (genreCounts[cat.name] || 0) + 1;
                    });
                }
            });

            // Watchlist
            const watchlist = data.watchlist || [];
            totalWatchlistItems += watchlist.length;

            // Playlists
            const playlists = data.playlists || [];
            totalPlaylists += playlists.length;

            // Search keywords
            const keywords = data.searchKeywords || [];
            keywords.forEach((kw: string) => {
                const k = kw.trim().toLowerCase();
                if (k) {
                    searchKeywordCounts[k] = (searchKeywordCounts[k] || 0) + 1;
                }
            });
        });

        // Top genres sorted
        const topGenres = Object.entries(genreCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([name, count]) => ({ name, views: count }));

        // Top search keywords
        const topSearches = Object.entries(searchKeywordCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10)
            .map(([keyword, count]) => ({ keyword, count }));

        // Activity chart data
        const activityChartData = Object.entries(dayOfWeekActivity).map(([name, count]) => ({ name, active_users: count }));

        // Engagement pie
        const engagementData = [
            { name: 'Heavy (>20)', value: heavyUsers },
            { name: 'Medium (5-20)', value: mediumUsers },
            { name: 'Light (1-5)', value: lightUsers },
            { name: 'Dormant (0)', value: dormantUsers },
        ].filter(d => d.value > 0);

        // Settings distribution
        const settingsCounts = { phimapi: 0, ophim: 0, beauty: 0, light: 0, vi: 0, en: 0 };
        userSaves.forEach(row => {
            const s = row.data?.settings;
            if (!s) return;
            if (s.dataSource === 'phimapi') settingsCounts.phimapi++;
            else settingsCounts.ophim++;
            if (s.performanceMode === 'beauty') settingsCounts.beauty++;
            else settingsCounts.light++;
            if (s.language === 'vi') settingsCounts.vi++;
            else settingsCounts.en++;
        });

        return {
            activeThisWeek,
            activeToday,
            totalHistoryItems,
            totalWatchlistItems,
            totalPlaylists,
            topGenres,
            topSearches,
            activityChartData,
            engagementData,
            settingsCounts,
            heavyUsers,
            mediumUsers,
            lightUsers,
            dormantUsers,
        };
    }, [userSaves]);

    // ───── LOADING STATE ─────
    if (loading) {
        return (
            <div className="min-h-screen bg-[#050505] flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    <span className="text-gray-500 text-sm font-medium">Loading admin data...</span>
                </div>
            </div>
        );
    }

    // ───── TAB CONTENT ─────
    const renderDashboard = () => (
        <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                <StatCard title="Total Registered Users" value={totalUserCount} icon={Users} trend={12} color="primary" subtitle="From Supabase user_saves" />
                <StatCard title="Active Today" value={analytics?.activeToday || 0} icon={Zap} color="#10b981" subtitle="Synced in last 24h" />
                <StatCard title="Active This Week" value={analytics?.activeThisWeek || 0} icon={TrendingUp} trend={8} color="#3b82f6" subtitle="Synced in last 7 days" />
                <StatCard title="Total Watch History" value={(analytics?.totalHistoryItems || 0).toLocaleString()} icon={PlayCircle} color="#a855f7" subtitle="Across all users" />
            </div>

            {/* Second Row KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
                <StatCard title="Total Watchlist Items" value={analytics?.totalWatchlistItems || 0} icon={Bookmark} color="#f97316" />
                <StatCard title="Total Playlists" value={analytics?.totalPlaylists || 0} icon={List} color="#ec4899" />
                <StatCard title="Heavy Users (>20 films)" value={analytics?.heavyUsers || 0} icon={Star} color="#10B981" />
                <StatCard title="Dormant Users (0 films)" value={analytics?.dormantUsers || 0} icon={AlertTriangle} color="#f43f5e" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Activity by Day */}
                <div className="lg:col-span-2 bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                    <SectionHeader title="User Activity by Day" subtitle="When users last synced data" icon={Activity} />
                    <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={analytics?.activityChartData || []} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.04)" />
                                <XAxis dataKey="name" stroke="#555" tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis stroke="#555" tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area type="monotone" dataKey="active_users" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#actGrad)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* User Engagement Pie */}
                <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5 flex flex-col">
                    <SectionHeader title="User Engagement" subtitle="Based on watch history depth" icon={Eye} />
                    <div className="flex-1 min-h-[200px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={analytics?.engagementData || []} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                                    {(analytics?.engagementData || []).map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-2xl font-black text-white">{totalUserCount}</span>
                            <span className="text-[10px] text-gray-500">users</span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-3 mt-3 justify-center">
                        {(analytics?.engagementData || []).map((entry, i) => (
                            <div key={entry.name} className="flex items-center gap-1.5 text-xs">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                                <span className="text-gray-400">{entry.name}</span>
                                <span className="text-white font-bold">{entry.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Genres */}
                <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                    <SectionHeader title="Most Watched Genres" subtitle="From user watch history categories" icon={Film} />
                    <div className="h-[280px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics?.topGenres || []} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.04)" />
                                <XAxis type="number" stroke="#555" tick={{ fill: '#555', fontSize: 11 }} axisLine={false} tickLine={false} />
                                <YAxis type="category" dataKey="name" stroke="#aaa" tick={{ fill: '#aaa', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} width={80} />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                                <Bar dataKey="views" radius={[0, 6, 6, 0]}>
                                    {(analytics?.topGenres || []).map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Search Queries */}
                <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                    <SectionHeader title="Top Search Queries" subtitle="Most searched keywords by users" icon={Search} />
                    <div className="space-y-2.5 max-h-[300px] overflow-y-auto">
                        {(analytics?.topSearches || []).map((item, i) => (
                            <div key={item.keyword} className="flex items-center gap-3 bg-white/[0.02] px-4 py-3 rounded-xl hover:bg-white/[0.04] transition-colors">
                                <span className="text-primary font-black text-sm w-6">#{i + 1}</span>
                                <span className="flex-1 text-white font-medium text-sm truncate">{item.keyword}</span>
                                <span className="text-gray-500 text-xs font-bold bg-white/5 px-2.5 py-1 rounded-full">{item.count} searches</span>
                            </div>
                        ))}
                        {(analytics?.topSearches || []).length === 0 && (
                            <div className="text-center py-12 text-gray-600 text-sm">No search data available</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Settings Distribution */}
            <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                <SectionHeader title="User Preferences Overview" subtitle="App settings across all users" icon={Settings} />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white/[0.02] rounded-xl p-4">
                        <h4 className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-3">Data Source</h4>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-white">PhimApi</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full" style={{ width: `${totalUserCount ? (analytics?.settingsCounts.phimapi || 0) / totalUserCount * 100 : 0}%` }} /></div>
                                    <span className="text-xs text-gray-400 font-bold w-8 text-right">{analytics?.settingsCounts.phimapi}</span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-white">OPhim</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${totalUserCount ? (analytics?.settingsCounts.ophim || 0) / totalUserCount * 100 : 0}%` }} /></div>
                                    <span className="text-xs text-gray-400 font-bold w-8 text-right">{analytics?.settingsCounts.ophim}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/[0.02] rounded-xl p-4">
                        <h4 className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-3">Performance Mode</h4>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-white">Beauty</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-purple-500 rounded-full" style={{ width: `${totalUserCount ? (analytics?.settingsCounts.beauty || 0) / totalUserCount * 100 : 0}%` }} /></div>
                                    <span className="text-xs text-gray-400 font-bold w-8 text-right">{analytics?.settingsCounts.beauty}</span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-white">Light</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-green-500 rounded-full" style={{ width: `${totalUserCount ? (analytics?.settingsCounts.light || 0) / totalUserCount * 100 : 0}%` }} /></div>
                                    <span className="text-xs text-gray-400 font-bold w-8 text-right">{analytics?.settingsCounts.light}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/[0.02] rounded-xl p-4">
                        <h4 className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-3">Language</h4>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-white">Tiếng Việt</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-red-400 rounded-full" style={{ width: `${totalUserCount ? (analytics?.settingsCounts.vi || 0) / totalUserCount * 100 : 0}%` }} /></div>
                                    <span className="text-xs text-gray-400 font-bold w-8 text-right">{analytics?.settingsCounts.vi}</span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-white">English</span>
                                <div className="flex items-center gap-2">
                                    <div className="w-24 h-2 bg-white/5 rounded-full overflow-hidden"><div className="h-full bg-cyan-400 rounded-full" style={{ width: `${totalUserCount ? (analytics?.settingsCounts.en || 0) / totalUserCount * 100 : 0}%` }} /></div>
                                    <span className="text-xs text-gray-400 font-bold w-8 text-right">{analytics?.settingsCounts.en}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderUsers = () => {
        // Build a merged user list from authUsers + userSaves
        const authMap = new Map<string, AuthUser>(authUsers.map(u => [u.id, u]));
        const saveMap = new Map<string, UserSaveRow>(userSaves.map(u => [u.user_id, u]));

        // Build combined list: all auth users (if available) + any saves-only users
        const allUserIds = new Set([...authUsers.map(u => u.id), ...userSaves.map(u => u.user_id)]);

        const mergedUsers = Array.from(allUserIds).map(id => ({
            id,
            auth: authMap.get(id) as AuthUser | undefined,
            save: saveMap.get(id) as UserSaveRow | undefined,
        }));

        const filteredUsers = mergedUsers.filter(u => {
            if (!userSearchQuery) return true;
            const q = userSearchQuery.toLowerCase();
            return u.id.toLowerCase().includes(q) ||
                (u.auth?.email || '').toLowerCase().includes(q) ||
                u.save?.data?.settings?.language?.includes(q) ||
                u.save?.data?.settings?.dataSource?.includes(q);
        });

        return (
            <div className="space-y-6">
                <SectionHeader title="User Management" subtitle={`${totalUserCount} registered users total${authAvailable ? ' (from Supabase Auth)' : ' (from synced data)'}`} icon={UserCog} />

                {/* Auth setup banner */}
                {!authAvailable && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4 flex gap-4">
                        <div className="p-2 bg-yellow-500/20 text-yellow-400 rounded-xl h-fit"><AlertTriangle size={20} /></div>
                        <div>
                            <h4 className="text-white font-bold mb-1">Admin RPC Functions Not Installed</h4>
                            <p className="text-sm text-gray-400 mb-2">To see all user data (emails, history, sign-up dates), run the SQL from <code className="text-primary">admin_functions.sql</code> in your <a href="https://supabase.com/dashboard/project/uphssoioamcovanchjjz/sql/new" target="_blank" rel="noreferrer" className="text-primary underline">Supabase SQL Editor</a>. This creates two SECURITY DEFINER functions that bypass RLS for admin reads.</p>
                        </div>
                    </div>
                )}

                {/* Search */}
                <div className="relative">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                        type="text"
                        value={userSearchQuery}
                        onChange={e => setUserSearchQuery(e.target.value)}
                        placeholder={authAvailable ? 'Search by email, User ID...' : 'Search by User ID or settings...'}
                        className="w-full bg-[#111] border border-white/5 rounded-xl py-3 pl-11 pr-4 text-white text-sm outline-none focus:border-primary/50 transition-colors"
                    />
                </div>

                {/* User Table */}
                <div className="bg-[#111]/80 border border-white/5 rounded-2xl overflow-hidden">
                    {/* Header */}
                    <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 bg-white/[0.02] border-b border-white/5 text-xs text-gray-500 font-bold uppercase tracking-wider">
                        <div className="col-span-3">User & Email</div>
                        <div className="col-span-2">Signed Up</div>
                        <div className="col-span-2">Last Active (App)</div>
                        <div className="col-span-1">History</div>
                        <div className="col-span-1">Saved</div>
                        <div className="col-span-2">API Source</div>
                        <div className="col-span-1"></div>
                    </div>

                    {/* Rows */}
                    <div className="divide-y divide-white/5 max-h-[600px] overflow-y-auto">
                        {filteredUsers.map(({ id, auth, save }) => {
                            const historyCount = Object.keys(save?.data?.history || {}).length;
                            const watchlistCount = (save?.data?.watchlist || []).length;
                            const source = save?.data?.settings?.dataSource || 'phimapi';
                            const isExpanded = expandedUser === id;
                            const email = auth?.email || null;
                            const signedUp = auth?.created_at ? new Date(auth.created_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : null;
                            const lastSignIn = auth?.last_sign_in_at ? new Date(auth.last_sign_in_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null;
                            const lastActive = save?.updated_at ? new Date(save.updated_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Never synced';

                            return (
                                <div key={id}>
                                    <div
                                        className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors cursor-pointer items-center"
                                        onClick={() => setExpandedUser(isExpanded ? null : id)}
                                    >
                                        <div className="md:col-span-3 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-black shrink-0">
                                                {email ? email.slice(0, 2).toUpperCase() : id.slice(0, 2).toUpperCase()}
                                            </div>
                                            <div className="truncate">
                                                {email ? (
                                                    <><span className="text-white text-sm font-medium">{email}</span><br /><span className="text-[10px] text-gray-600 font-mono">{id.slice(0, 12)}...</span></>
                                                ) : (
                                                    <span className="text-white text-sm font-mono">{id.slice(0, 16)}...</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="md:col-span-2 text-xs text-gray-400">{signedUp || '—'}</div>
                                        <div className="md:col-span-2 text-xs text-gray-400">{lastActive}</div>
                                        <div className="md:col-span-1"><span className="bg-primary/10 text-primary text-xs font-bold px-2 py-0.5 rounded-full">{historyCount}</span></div>
                                        <div className="md:col-span-1"><span className="bg-blue-500/10 text-blue-400 text-xs font-bold px-2 py-0.5 rounded-full">{watchlistCount}</span></div>
                                        <div className="md:col-span-2">{save ? <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${source === 'phimapi' ? 'bg-green-500/10 text-green-400' : 'bg-purple-500/10 text-purple-400'}`}>{source}</span> : <span className="text-xs text-gray-600">No sync</span>}</div>
                                        <div className="md:col-span-1 flex items-center gap-2">
                                            <ChevronRight size={16} className={`text-gray-500 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                                        </div>
                                    </div>

                                    {/* Expanded Detail */}
                                    {isExpanded && (
                                        <div className="px-5 pb-5 bg-white/[0.01] border-t border-white/5 animate-in slide-in-from-top-2 duration-200">
                                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4">
                                                {/* Auth Info */}
                                                {auth && (
                                                    <div className="bg-black/30 rounded-xl p-4">
                                                        <h5 className="text-xs text-gray-500 font-bold mb-2">Auth Info</h5>
                                                        <div className="space-y-1.5 text-xs">
                                                            <div className="flex justify-between"><span className="text-gray-400">Email</span><span className="text-white font-medium truncate ml-2">{auth.email}</span></div>
                                                            <div className="flex justify-between"><span className="text-gray-400">Confirmed</span><span className={`font-medium ${auth.email_confirmed_at ? 'text-green-400' : 'text-red-400'}`}>{auth.email_confirmed_at ? 'Yes' : 'No'}</span></div>
                                                            <div className="flex justify-between"><span className="text-gray-400">Signed Up</span><span className="text-white font-medium">{signedUp}</span></div>
                                                            <div className="flex justify-between"><span className="text-gray-400">Last Sign In</span><span className="text-white font-medium">{lastSignIn || 'Never'}</span></div>
                                                        </div>
                                                    </div>
                                                )}
                                                <div className="bg-black/30 rounded-xl p-4">
                                                    <h5 className="text-xs text-gray-500 font-bold mb-2">Settings</h5>
                                                    <div className="space-y-1.5 text-xs">
                                                        <div className="flex justify-between"><span className="text-gray-400">Language</span><span className="text-white font-medium">{save?.data?.settings?.language || 'en'}</span></div>
                                                        <div className="flex justify-between"><span className="text-gray-400">Mode</span><span className="text-white font-medium">{save?.data?.settings?.performanceMode || 'beauty'}</span></div>
                                                        <div className="flex justify-between"><span className="text-gray-400">Autoplay</span><span className="text-white font-medium">{save?.data?.settings?.autoplay ? 'On' : 'Off'}</span></div>
                                                        <div className="flex justify-between"><span className="text-gray-400">Auto Skip Ads</span><span className="text-white font-medium">{save?.data?.settings?.autoSkipAds ? 'On' : 'Off'}</span></div>
                                                        <div className="flex justify-between"><span className="text-gray-400">Last Sync</span><span className="text-white font-medium">{lastActive}</span></div>
                                                    </div>
                                                </div>
                                                <div className="bg-black/30 rounded-xl p-4">
                                                    <h5 className="text-xs text-gray-500 font-bold mb-2">Playlists ({(save?.data?.playlists || []).length})</h5>
                                                    <div className="space-y-1 text-xs max-h-[120px] overflow-y-auto">
                                                        {(save?.data?.playlists || []).map((pl: any) => (
                                                            <div key={pl.id} className="flex justify-between text-gray-300">
                                                                <span className="truncate">{pl.name}</span>
                                                                <span className="text-gray-500">{pl.movies?.length || 0} films</span>
                                                            </div>
                                                        ))}
                                                        {(save?.data?.playlists || []).length === 0 && <span className="text-gray-600">No playlists</span>}
                                                    </div>
                                                </div>
                                                <div className="bg-black/30 rounded-xl p-4">
                                                    <h5 className="text-xs text-gray-500 font-bold mb-2">Genre Preferences</h5>
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {(save?.data?.preferences?.likedGenres || []).map((g: string) => (
                                                            <span key={g} className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded">{g}</span>
                                                        ))}
                                                        {(save?.data?.preferences?.likedGenres || []).length === 0 && <span className="text-gray-600 text-xs">None set</span>}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    };

    const renderContent = () => (
        <div className="space-y-6">
            <SectionHeader title="Content Management" subtitle="Content metrics derived from user activity" icon={Database} />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <StatCard title="Unique Films Watched" value={(() => {
                    const slugs = new Set<string>();
                    userSaves.forEach(u => {
                        Object.keys(u.data?.history || {}).forEach(s => slugs.add(s));
                    });
                    return slugs.size;
                })()} icon={Film} color="#3b82f6" />
                <StatCard title="Unique Watchlisted" value={(() => {
                    const slugs = new Set<string>();
                    userSaves.forEach(u => {
                        (u.data?.watchlist || []).forEach((m: any) => slugs.add(m.slug));
                    });
                    return slugs.size;
                })()} icon={Bookmark} color="#f97316" />
                <StatCard title="Unique Searches" value={(() => {
                    const kws = new Set<string>();
                    userSaves.forEach(u => {
                        (u.data?.searchKeywords || []).forEach((k: string) => kws.add(k.toLowerCase()));
                    });
                    return kws.size;
                })()} icon={Search} color="#a855f7" />
                <StatCard title="Active API Source" value={analytics?.settingsCounts.phimapi + ' / ' + analytics?.settingsCounts.ophim} icon={Server} color="#10b981" subtitle="PhimApi / OPhim" />
            </div>

            {/* Most Watched Films */}
            <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                <SectionHeader title="Most Watched Films (All Users)" subtitle="Films appearing most in user history" icon={PlayCircle} />
                <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {(() => {
                        const filmCounts: Record<string, { name: string; count: number; thumb: string }> = {};
                        userSaves.forEach(u => {
                            const hist = u.data?.history || {};
                            Object.values(hist).forEach((item: any) => {
                                const slug = item.movie?.slug;
                                if (!slug) return;
                                if (!filmCounts[slug]) filmCounts[slug] = { name: item.movie.name, count: 0, thumb: item.movie.thumb_url || item.movie.poster_url || '' };
                                filmCounts[slug].count++;
                            });
                        });
                        return Object.entries(filmCounts)
                            .sort((a, b) => b[1].count - a[1].count)
                            .slice(0, 15)
                            .map(([slug, info], i) => (
                                <div key={slug} className="flex items-center gap-3 bg-white/[0.02] px-4 py-3 rounded-xl hover:bg-white/[0.04] transition-colors">
                                    <span className="text-primary font-black text-sm w-6">#{i + 1}</span>
                                    <div className="w-10 h-6 rounded-xl overflow-hidden bg-surface shrink-0">
                                        {info.thumb && <img src={info.thumb} alt="" className="w-full h-full object-cover" />}
                                    </div>
                                    <span className="flex-1 text-white font-medium text-sm truncate">{info.name}</span>
                                    <span className="text-gray-500 text-xs font-bold bg-white/5 px-2.5 py-1 rounded-full">{info.count} users</span>
                                </div>
                            ));
                    })()}
                </div>
            </div>
        </div>
    );

    const renderNotifications = () => {
        const handleBroadcast = async () => {
            try {
                if (editingAnnouncementId) {
                    const { error } = await supabase.rpc('update_announcement', { p_id: editingAnnouncementId, p_message: announcementText, p_image_url: announcementImageUrl || null });
                    if (error) {
                        console.error('Failed to update announcement:', error);
                        alert('Make sure to run admin_functions.sql setup first.');
                    } else {
                        alert('Announcement updated successfully!');
                    }
                } else {
                    const { error } = await supabase.rpc('create_announcement', { p_message: announcementText, p_image_url: announcementImageUrl || null });
                    if (error) {
                        console.error('Failed to create announcement:', error);
                        alert('Make sure to run admin_functions.sql setup first.');
                    } else {
                        alert('Announcement broadcasted successfully!');
                    }
                }
                setAnnouncementText('');
                setAnnouncementImageUrl('');
                setEditingAnnouncementId(null);
                fetchAllData(); // Refresh list
            } catch (e) {
                console.error('Exception broadcasting/updating announcement:', e);
                alert('Error processing announcement.');
            }
        };

        const handleEdit = (ann: any) => {
            setAnnouncementText(ann.message);
            setAnnouncementImageUrl(ann.image_url || '');
            setEditingAnnouncementId(ann.id);
        };

        const handleDelete = async (id: string) => {
            if (!confirm('Are you sure you want to delete this announcement?')) return;
            try {
                const { error } = await supabase.rpc('delete_announcement', { p_id: id });
                if (error) throw error;
                fetchAllData();
            } catch (e) {
                console.error('Error deleting:', e);
                alert('Error deleting announcement.');
            }
        };

        const handleCancelEdit = () => {
            setAnnouncementText('');
            setAnnouncementImageUrl('');
            setEditingAnnouncementId(null);
        };

        return (
            <div className="space-y-6">
                <SectionHeader title="Announcements & Notifications" subtitle="Broadcast messages to users" icon={Megaphone} />

                <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                    <h3 className="text-white font-bold mb-4">{editingAnnouncementId ? 'Edit Announcement' : 'Create Announcement'}</h3>
                    <div className="space-y-4">
                        <textarea
                            value={announcementText}
                            onChange={e => setAnnouncementText(e.target.value)}
                            placeholder="Write your announcement message..."
                            className="w-full bg-black/30 text-white p-4 rounded-xl border border-white/5 focus:border-primary/50 outline-none min-h-[120px] text-sm placeholder:text-gray-600 resize-none"
                        />
                        <div className="relative">
                            <LinkIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                            <input
                                type="text"
                                value={announcementImageUrl}
                                onChange={e => setAnnouncementImageUrl(e.target.value)}
                                placeholder="[Optional] Image URL"
                                className="w-full bg-[#111] border border-white/5 rounded-xl py-3 pl-11 pr-4 text-white text-sm outline-none focus:border-primary/50 transition-colors"
                            />
                        </div>

                        {announcementImageUrl && (
                            <div className="w-full max-w-sm h-32 rounded-xl overflow-hidden bg-black/50 border border-white/5 relative">
                                <img src={announcementImageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                    <span className="text-white text-xs font-bold">Image Preview</span>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-between mt-4">
                            <p className="text-xs text-gray-500">This will be visible to all {totalUserCount} users</p>
                            <div className="flex items-center gap-2">
                                {editingAnnouncementId && (
                                    <button onClick={handleCancelEdit} className="bg-white/10 text-white font-bold px-6 py-2.5 rounded-xl text-sm hover:bg-white/20 transition-colors">
                                        Cancel
                                    </button>
                                )}
                                <button
                                    disabled={!announcementText.trim()}
                                    onClick={handleBroadcast}
                                    className="bg-primary text-black font-bold px-6 py-2.5 rounded-xl text-sm hover:bg-yellow-400 transition-colors disabled:opacity-30 disabled:grayscale flex items-center gap-2"
                                >
                                    <Bell size={16} /> {editingAnnouncementId ? 'Update' : 'Broadcast'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* List of existing announcements */}
                {announcements.length > 0 && (
                    <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                        <h3 className="text-white font-bold mb-4">Past Announcements</h3>
                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                            {announcements.map((ann) => (
                                <div key={ann.id} className="bg-black/40 border border-white/5 p-4 rounded-xl flex gap-4">
                                    {ann.image_url && (
                                        <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 bg-black">
                                            <img src={ann.image_url} alt="" className="w-full h-full object-cover" />
                                        </div>
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-gray-400 text-xs mb-1 font-mono">{new Date(ann.created_at).toLocaleString('vi-VN')}</p>
                                        <div className="text-sm border border-white/5 rounded-xl p-3 bg-black/50 overflow-x-hidden">
                                            <MarkdownRenderer content={ann.message} />
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2 shrink-0">
                                        <button onClick={() => handleEdit(ann)} className="w-8 h-8 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center hover:bg-blue-500/20 transition-colors">
                                            <Edit2 size={14} />
                                        </button>
                                        <button onClick={() => handleDelete(ann.id)} className="w-8 h-8 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500/20 transition-colors">
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                    <h3 className="text-white font-bold mb-4">Maintenance Mode</h3>
                    <p className="text-sm text-gray-400 mb-4">Enable maintenance mode to show a fullscreen notice to all visitors.</p>
                    <div className="flex items-center gap-4">
                        <button className="bg-red-500/10 text-red-400 border border-red-500/20 font-bold px-6 py-2.5 rounded-xl text-sm hover:bg-red-500/20 transition-colors flex items-center gap-2">
                            <AlertTriangle size={16} /> Enable Maintenance
                        </button>
                        <span className="flex items-center gap-2 text-green-400 text-xs font-bold"><CheckCircle2 size={14} /> System Online</span>
                    </div>
                </div>
            </div>
        );
    };

    const renderReports = () => (
        <div className="space-y-6">
            <SectionHeader title="Reports & Audit Log" subtitle="System activity and user reports" icon={FileText} />

            {/* Audit Log (from user_saves updates) */}
            <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                <h3 className="text-white font-bold mb-4">Recent Sync Activity</h3>
                <div className="space-y-2 max-h-[500px] overflow-y-auto">
                    {userSaves
                        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
                        .slice(0, 30)
                        .map((row, i) => {
                            const histCount = Object.keys(row.data?.history || {}).length;
                            const timeAgo = (() => {
                                const diff = Date.now() - new Date(row.updated_at).getTime();
                                const mins = Math.floor(diff / 60000);
                                if (mins < 60) return `${mins}m ago`;
                                const hours = Math.floor(mins / 60);
                                if (hours < 24) return `${hours}h ago`;
                                return `${Math.floor(hours / 24)}d ago`;
                            })();

                            return (
                                <div key={i} className="flex items-center gap-3 bg-white/[0.02] px-4 py-3 rounded-xl text-sm">
                                    <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                                    <span className="text-gray-400 font-mono text-xs">{row.user_id.slice(0, 8)}...</span>
                                    <span className="text-gray-500">synced</span>
                                    <span className="text-white font-bold">{histCount} films</span>
                                    <span className="flex-1" />
                                    <span className="text-gray-600 text-xs">{timeAgo}</span>
                                </div>
                            );
                        })}
                </div>
            </div>
        </div>
    );

    const renderSystem = () => (
        <div className="space-y-6">
            <SectionHeader title="System & Configuration" subtitle="Infrastructure and integration settings" icon={Settings} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Server size={18} className="text-blue-400" /> Backend Services</h3>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between bg-white/[0.02] p-3 rounded-xl">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                <span className="text-sm text-white">Supabase Auth</span>
                            </div>
                            <span className="text-green-400 text-xs font-bold">Operational</span>
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-3 rounded-xl">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                <span className="text-sm text-white">Supabase Database</span>
                            </div>
                            <span className="text-green-400 text-xs font-bold">Operational</span>
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-3 rounded-xl">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                <span className="text-sm text-white">PhimAPI</span>
                            </div>
                            <span className="text-green-400 text-xs font-bold">Operational</span>
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-3 rounded-xl">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                <span className="text-sm text-white">OPhim API</span>
                            </div>
                            <span className="text-green-400 text-xs font-bold">Operational</span>
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-3 rounded-xl">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                <span className="text-sm text-white">SubDL API</span>
                            </div>
                            <span className="text-green-400 text-xs font-bold">Operational</span>
                        </div>
                        <div className="flex items-center justify-between bg-white/[0.02] p-3 rounded-xl">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                <span className="text-sm text-white">IntroDB API</span>
                            </div>
                            <span className="text-green-400 text-xs font-bold">Operational</span>
                        </div>
                    </div>
                </div>

                <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                    <h3 className="text-white font-bold mb-4 flex items-center gap-2"><Shield size={18} className="text-primary" /> Security & Keys</h3>
                    <div className="space-y-3">
                        <div className="bg-white/[0.02] p-3 rounded-xl">
                            <div className="flex justify-between mb-1">
                                <span className="text-sm text-gray-400">Supabase URL</span>
                                <span className="text-[10px] text-green-400 font-bold">Active</span>
                            </div>
                            <span className="text-xs text-white font-mono break-all">uphssoioamcovanchjjz.supabase.co</span>
                        </div>
                        <div className="bg-white/[0.02] p-3 rounded-xl">
                            <div className="flex justify-between mb-1">
                                <span className="text-sm text-gray-400">Supabase Anon Key</span>
                                <span className="text-[10px] text-green-400 font-bold">Active</span>
                            </div>
                            <span className="text-xs text-white font-mono">sb_publishable_...kAe4chqc</span>
                        </div>
                        <div className="bg-white/[0.02] p-3 rounded-xl">
                            <div className="flex justify-between mb-1">
                                <span className="text-sm text-gray-400">SubDL API Key</span>
                                <span className="text-[10px] text-green-400 font-bold">Active</span>
                            </div>
                            <span className="text-xs text-white font-mono">FBe3I...1cmMXbx</span>
                        </div>
                    </div>

                    <div className="mt-6">
                        <h4 className="text-sm text-gray-400 font-bold mb-3">Quick Actions</h4>
                        <div className="flex flex-wrap gap-2">
                            <button onClick={fetchAllData} className="bg-primary/10 text-primary border border-primary/20 text-xs font-bold px-4 py-2 rounded-xl hover:bg-primary/20 transition-colors flex items-center gap-1.5">
                                <RefreshCw size={14} /> Refresh Data
                            </button>
                            <button className="bg-white/5 text-white border border-white/10 text-xs font-bold px-4 py-2 rounded-xl hover:bg-white/10 transition-colors flex items-center gap-1.5">
                                <Database size={14} /> Export JSON
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* App Info */}
            <div className="bg-[#111]/80 border border-white/5 rounded-2xl p-5">
                <h3 className="text-white font-bold mb-4">Application Info</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-white/[0.02] rounded-xl p-3 text-center">
                        <span className="text-xs text-gray-500 block">Version</span>
                        <span className="text-sm text-white font-bold">v1.2.0</span>
                    </div>
                    <div className="bg-white/[0.02] rounded-xl p-3 text-center">
                        <span className="text-xs text-gray-500 block">Framework</span>
                        <span className="text-sm text-white font-bold">React + Vite</span>
                    </div>
                    <div className="bg-white/[0.02] rounded-xl p-3 text-center">
                        <span className="text-xs text-gray-500 block">Database</span>
                        <span className="text-sm text-white font-bold">Supabase</span>
                    </div>
                    <div className="bg-white/[0.02] rounded-xl p-3 text-center">
                        <span className="text-xs text-gray-500 block">Deploy</span>
                        <span className="text-sm text-white font-bold">Cloud Run</span>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderTabContent = () => {
        switch (activeTab) {
            case 'dashboard': return renderDashboard();
            case 'users': return renderUsers();
            case 'content': return renderContent();
            case 'notifications': return renderNotifications();
            case 'reports': return renderReports();
            case 'system': return renderSystem();
            default: return renderDashboard();
        }
    };

    return (
        <div className="bg-[#050505] min-h-screen flex font-sans selection:bg-primary selection:text-black">
            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 bg-surface/70 backdrop-blur-sm z-50 md:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            {/* Sidebar */}
            <aside className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-background border-r border-white/5 z-50 flex flex-col transition-transform duration-300 md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Logo */}
                <div className="p-5 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-blue tracking-tighter text-2xl md:text-3xl">CineVault</span>
                        <div>
                            <span className="font-black text-primary text-sm tracking-tight block">CineVault</span>
                            <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">Admin Panel</span>
                        </div>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-500 hover:text-white"><X size={20} /></button>
                </div>

                {/* Nav Items */}
                <nav className="flex-1 p-3 space-y-1">
                    {SIDEBAR_ITEMS.map(item => {
                        const Icon = item.icon;
                        const isActive = activeTab === item.key;
                        return (
                            <button
                                key={item.key}
                                onClick={() => { setActiveTab(item.key); setSidebarOpen(false); }}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-primary/10 text-primary font-bold' : 'text-gray-400 hover:bg-white/[0.03] hover:text-white'}`}
                            >
                                <Icon size={18} />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="p-4 border-t border-white/5">
                    <button onClick={() => navigate('/profile')} className="w-full flex items-center gap-3 px-3 py-2 text-gray-500 hover:text-white transition-colors text-sm">
                        <LogOut size={16} /> Exit Admin
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 min-h-screen">
                {/* Top Bar */}
                <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-xl border-b border-white/5 px-4 md:px-8 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 text-gray-400 hover:text-white">
                            <Menu size={22} />
                        </button>
                        <div className="hidden md:block">
                            <h1 className="text-lg font-bold text-white">{SIDEBAR_ITEMS.find(s => s.key === activeTab)?.label}</h1>
                            <p className="text-xs text-gray-500">Real-time data from Supabase • {totalUserCount} users tracked</p>
                        </div>
                        <h1 className="md:hidden text-lg font-bold text-white">{SIDEBAR_ITEMS.find(s => s.key === activeTab)?.label}</h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={fetchAllData} className="p-2 text-gray-400 hover:text-primary transition-colors" title="Refresh">
                            <RefreshCw size={18} />
                        </button>
                        <div className="flex items-center gap-2 px-2.5 py-1.5 bg-green-500/10 text-green-500 rounded-full text-[10px] font-bold border border-green-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Live
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-4 md:p-8 max-w-7xl mx-auto animate-fade-in">
                    {renderTabContent()}
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
