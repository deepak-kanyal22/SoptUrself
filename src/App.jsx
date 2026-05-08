import { useState, useEffect, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import {
  RefreshCw,
  Moon,
  Sun,
  Satellite,
  Newspaper,
  BarChart2,
  Wifi,
  WifiOff,
  MapPin,
  Zap,
  Globe,
  Users,
} from 'lucide-react';
import { useISS } from './hooks/useISS';
import { useNews } from './hooks/useNews';
import ISSMap from './components/ISS/ISSMap';
import ISSSpeedChart from './components/ISS/ISSSpeedChart';
import PeopleInSpace from './components/ISS/PeopleInSpace';
import NewsCard from './components/News/NewsCard';
import NewsChart from './components/News/NewsChart';
import Chatbot from './components/Chatbot/Chatbot';

// ─── Star field background ────────────────────────────────────────────────────
function StarField() {
  const stars = Array.from({ length: 80 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 0.5,
    opacity: Math.random() * 0.6 + 0.1,
    duration: Math.random() * 4 + 2,
  }));

  return (
    <div className="star-field">
      {stars.map(s => (
        <div
          key={s.id}
          className="star"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            '--opacity': s.opacity,
            '--duration': `${s.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, color, darkMode }) {
  return (
    <div
      className={`rounded-xl p-4 border relative overflow-hidden transition-all duration-300 hover:scale-[1.02] group
        ${darkMode
          ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
          : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
        }`}
    >
      {/* Glow accent */}
      <div
        className="absolute top-0 right-0 w-20 h-20 rounded-full opacity-10 blur-2xl group-hover:opacity-20 transition-opacity"
        style={{ background: color }}
      />
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className={`text-xs tracking-widest mb-1 uppercase font-mono ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
            {label}
          </p>
          <p
            className="font-display text-sm font-bold truncate"
            style={{ color }}
          >
            {value}
          </p>
        </div>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ml-2"
          style={{ background: `${color}20` }}
        >
          <Icon size={16} style={{ color }} />
        </div>
      </div>
    </div>
  );
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden animate-pulse">
      <div className="h-44 bg-slate-800" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-slate-800 rounded w-1/3" />
        <div className="h-4 bg-slate-800 rounded w-full" />
        <div className="h-4 bg-slate-800 rounded w-4/5" />
        <div className="h-3 bg-slate-800 rounded w-2/3" />
        <div className="h-7 bg-slate-800 rounded w-24 mt-2" />
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('orbitwatch_theme') !== 'light'
  );
  const [activeTab, setActiveTab] = useState('iss');
  const [activeNewsCategory, setActiveNewsCategory] = useState('technology');
  const [refreshing, setRefreshing] = useState(false);

  const iss = useISS();
  const news = useNews();

  // Fetch all news on mount
  useEffect(() => {
    news.fetchAll();
  }, []); // eslint-disable-line

  // Apply theme
  useEffect(() => {
    localStorage.setItem('orbitwatch_theme', darkMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Show toast on ISS error
  useEffect(() => {
    if (iss.error) {
      toast.error(iss.error, { id: 'iss-error', duration: 4000 });
    }
  }, [iss.error]);

  const handleRefreshISS = useCallback(async () => {
    setRefreshing(true);
    await iss.refresh();
    setRefreshing(false);
    toast.success('ISS data refreshed!', {
      icon: '🛸',
      style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155' },
    });
  }, [iss]);

  const handleRefreshNews = useCallback(() => {
    ['technology', 'science', 'health', 'business', 'sports'].forEach(cat =>
      localStorage.removeItem(`news_${cat}`)
    );
    news.fetchAll();
    toast.success('News refreshed!', {
      icon: '📰',
      style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155' },
    });
  }, [news]);

  const handleCategoryClick = useCallback((cat) => {
    setActiveNewsCategory(cat);
    setActiveTab('news');
  }, []);

  const dm = darkMode;

  // ── Nav tabs config
  const tabs = [
    { id: 'iss', label: 'ISS', Icon: Satellite },
    { id: 'news', label: 'NEWS', Icon: Newspaper },
    { id: 'charts', label: 'CHARTS', Icon: BarChart2 },
  ];

  return (
    <div
      className={`min-h-screen font-mono relative transition-colors duration-500
        ${dm ? 'bg-[#0a0e1a] text-slate-100' : 'bg-slate-50 text-slate-900'}`}
    >
      {dm && <StarField />}
      {dm && <div className="scan-line" />}

      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155' },
        }}
      />

      {/* ── Navbar ─────────────────────────────────────────────────────── */}
      <nav
        className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300
          ${dm
            ? 'bg-slate-950/80 border-slate-800/60'
            : 'bg-white/90 border-slate-200'
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <span className="text-2xl animate-float">🛸</span>
            <div>
              <span className="font-display text-cyan-400 text-base tracking-widest font-bold" style={{ textShadow: '0 0 20px rgba(0,212,255,0.5)' }}>
                ORBITWATCH
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                {iss.error ? (
                  <><WifiOff size={9} className="text-red-400" /><span className="text-[9px] font-mono text-red-400">Offline</span></>
                ) : (
                  <><Wifi size={9} className="text-green-400" /><span className="text-[9px] font-mono text-green-400">Live</span></>
                )}
              </div>
            </div>
          </div>

          {/* Tabs + theme toggle */}
          <div className="flex items-center gap-1">
            {tabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                id={`tab-${id}`}
                onClick={() => setActiveTab(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-display tracking-wide transition-all duration-200
                  ${activeTab === id
                    ? 'text-cyan-400 border'
                    : `${dm ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'} border border-transparent`
                  }`}
                style={
                  activeTab === id
                    ? { background: 'rgba(0,212,255,0.1)', borderColor: 'rgba(0,212,255,0.3)' }
                    : {}
                }
              >
                <Icon size={12} className="inline mr-1" />
                {label}
              </button>
            ))}
            <button
              id="theme-toggle"
              onClick={() => setDarkMode(d => !d)}
              className={`ml-2 p-2 rounded-lg transition-colors duration-200
                ${dm ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-500 hover:text-slate-900'}`}
              title="Toggle theme"
            >
              {dm ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Main Content ────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6 relative z-10">

        {/* ═══════════════ ISS TAB ═══════════════════════════════════════ */}
        {activeTab === 'iss' && (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard
                label="Latitude"
                value={iss.position ? `${iss.position.lat.toFixed(4)}°` : '---'}
                icon={MapPin}
                color="#00d4ff"
                darkMode={dm}
              />
              <StatCard
                label="Longitude"
                value={iss.position ? `${iss.position.lon.toFixed(4)}°` : '---'}
                icon={Globe}
                color="#7c3aed"
                darkMode={dm}
              />
              <StatCard
                label="Speed"
                value={iss.speed ? `${iss.speed.toLocaleString()} km/h` : '---'}
                icon={Zap}
                color="#f59e0b"
                darkMode={dm}
              />
              <StatCard
                label="Over"
                value={iss.location}
                icon={MapPin}
                color="#10b981"
                darkMode={dm}
              />
            </div>

            {/* Live Map */}
            <div
              className={`rounded-xl border overflow-hidden transition-colors ${dm ? 'border-slate-800' : 'border-slate-200'}`}
            >
              {/* Map header */}
              <div
                className={`flex items-center justify-between px-4 py-3 border-b
                  ${dm ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}
              >
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-cyan-400 text-xs tracking-widest">
                    LIVE ISS TRACKER
                  </h2>
                  <span
                    className="w-2 h-2 bg-green-400 rounded-full pulse-dot"
                    style={{ boxShadow: '0 0 6px rgba(74,222,128,0.8)' }}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-mono ${dm ? 'text-slate-500' : 'text-slate-400'}`}>
                    Updates every 15s
                  </span>
                  <button
                    id="iss-refresh"
                    onClick={handleRefreshISS}
                    disabled={refreshing}
                    className={`p-1.5 rounded-lg transition-colors ${dm ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-400 hover:text-slate-700'} disabled:opacity-50`}
                    title="Refresh ISS position"
                  >
                    <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
                  </button>
                </div>
              </div>
              <ISSMap position={iss.position} history={iss.history} />
            </div>

            {/* People in Space */}
            <div
              className={`rounded-xl border p-5 transition-colors ${dm ? 'bg-slate-900/80 border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}
            >
              <PeopleInSpace people={iss.people} />
            </div>
          </>
        )}

        {/* ═══════════════ NEWS TAB ════════════════════════════════════════ */}
        {activeTab === 'news' && (
          <>
            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">🔍</span>
                <input
                  id="news-search"
                  value={news.searchQuery}
                  onChange={e => news.setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  className={`w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border focus:outline-none transition-colors font-mono
                    ${dm
                      ? 'bg-slate-900 border-slate-700 text-slate-200 placeholder-slate-600 focus:border-cyan-400/40'
                      : 'bg-white border-slate-300 text-slate-800 focus:border-cyan-400/60'
                    }`}
                />
              </div>
              <select
                id="news-sort"
                value={news.sortBy}
                onChange={e => news.setSortBy(e.target.value)}
                className={`px-4 py-2.5 text-sm rounded-xl border focus:outline-none font-mono
                  ${dm ? 'bg-slate-900 border-slate-700 text-slate-200' : 'bg-white border-slate-300 text-slate-800'}`}
              >
                <option value="date">Sort: Date</option>
                <option value="source">Sort: Source</option>
              </select>
              <button
                id="news-refresh"
                onClick={handleRefreshNews}
                className="px-4 py-2.5 rounded-xl border text-sm font-mono flex items-center gap-2 transition-all
                           text-cyan-400 border-cyan-400/30 hover:bg-cyan-400/10"
              >
                <RefreshCw size={13} /> Refresh All
              </button>
            </div>

            {/* Category pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {news.categories.map(cat => (
                <button
                  key={cat}
                  id={`news-cat-${cat}`}
                  onClick={() => setActiveNewsCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-display tracking-wide whitespace-nowrap transition-all duration-200
                    ${activeNewsCategory === cat
                      ? 'text-cyan-400'
                      : `${dm ? 'text-slate-400 border border-slate-700 hover:border-slate-500' : 'text-slate-500 border border-slate-300'}`
                    }`}
                  style={
                    activeNewsCategory === cat
                      ? {
                          background: 'rgba(0,212,255,0.1)',
                          border: '1px solid rgba(0,212,255,0.35)',
                        }
                      : {}
                  }
                >
                  {cat.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Articles grid */}
            {news.loading[activeNewsCategory] ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : news.error[activeNewsCategory] ? (
              <div className={`rounded-xl border p-10 text-center ${dm ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <p className="text-4xl mb-3">⚠️</p>
                <p className="text-red-400 text-sm font-mono mb-4">{news.error[activeNewsCategory]}</p>
                <button
                  onClick={() => news.fetchCategory(activeNewsCategory)}
                  className="text-cyan-400 text-xs font-mono border border-cyan-400/30 px-4 py-2 rounded-lg hover:bg-cyan-400/10 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : news.getFiltered(activeNewsCategory).length === 0 ? (
              <div className={`rounded-xl border p-10 text-center ${dm ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <p className="text-4xl mb-3">🔍</p>
                <p className={`text-sm font-mono ${dm ? 'text-slate-500' : 'text-slate-400'}`}>
                  No articles found{news.searchQuery ? ` for "${news.searchQuery}"` : ''}.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {news.getFiltered(activeNewsCategory).slice(0, 10).map((article, i) => (
                  <NewsCard key={i} article={article} category={activeNewsCategory} />
                ))}
              </div>
            )}
          </>
        )}

        {/* ═══════════════ CHARTS TAB ══════════════════════════════════════ */}
        {activeTab === 'charts' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ISSSpeedChart speedHistory={iss.speedHistory} />
              <NewsChart articles={news.articles} onCategoryClick={handleCategoryClick} />
            </div>

            {/* ISS stats summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard label="Data Points" value={`${iss.speedHistory.length}/30`} icon={BarChart2} color="#00d4ff" darkMode={dm} />
              <StatCard label="Orbit Tracked" value={`${iss.history.length} pts`} icon={Satellite} color="#7c3aed" darkMode={dm} />
              <StatCard label="Current Speed" value={iss.speed ? `${iss.speed.toLocaleString()}` : '---'} icon={Zap} color="#f59e0b" darkMode={dm} />
              <StatCard label="Crew" value={`${iss.people.number} people`} icon={Users} color="#10b981" darkMode={dm} />
            </div>

            {/* Mini map in charts view */}
            <div
              className={`rounded-xl border overflow-hidden ${dm ? 'border-slate-800' : 'border-slate-200'}`}
            >
              <div className={`px-4 py-3 border-b ${dm ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <h2 className="font-display text-cyan-400 text-xs tracking-widest">
                  ISS ORBIT PATH — CHARTS VIEW
                </h2>
              </div>
              <ISSMap position={iss.position} history={iss.history} />
            </div>
          </div>
        )}
      </main>

      {/* ── Chatbot ─────────────────────────────────────────────────────── */}
      <Chatbot issData={iss} newsData={news.articles} />

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer
        className={`relative z-10 border-t mt-10 py-4 text-center
          ${dm ? 'border-slate-800 text-slate-600' : 'border-slate-200 text-slate-400'}`}
      >
        <p className="text-xs font-mono tracking-wider">
          🛸 ORBITWATCH &nbsp;•&nbsp; ISS data from{' '}
          <a href="https://open-notify.org" target="_blank" rel="noopener noreferrer" className="text-cyan-400/70 hover:text-cyan-400 transition-colors">
            Open Notify
          </a>
          &nbsp;•&nbsp; News from{' '}
          <a href="https://newsapi.org" target="_blank" rel="noopener noreferrer" className="text-cyan-400/70 hover:text-cyan-400 transition-colors">
            NewsAPI
          </a>
        </p>
      </footer>
    </div>
  );
}
