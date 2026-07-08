import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'sonner';
import type { Stall, Canteen, StallFilters, SortOption } from '../../types';
import * as api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

const SPICE_LABELS: Record<string, string> = {
  none: '不辣',
  mild: '微辣',
  medium: '中辣',
  hot: '大辣',
  extra_hot: '变态辣',
};

const QUICK_FILTERS = [
  { key: 'distance', label: '离我最近', icon: '📍', type: 'sort' },
  { key: 'rating', label: '评分最高', icon: '⭐', type: 'sort' },
  { key: 'price20', label: '人均＜20元', icon: '💰', type: 'price' },
  { key: 'none', label: '不辣', icon: '🌿', type: 'spice' },
  { key: '面食', label: '面食', icon: '🍜', type: 'cuisine' },
  { key: '川菜', label: '川菜', icon: '🥘', type: 'cuisine' },
  { key: '粤菜', label: '粤菜', icon: '🍱', type: 'cuisine' },
  { key: '饮品', label: '饮品', icon: '🥤', type: 'cuisine' },
  { key: 'gathering', label: '适合聚餐', icon: '🪑', type: 'feature' },
  { key: 'staff', label: '教职工窗口', icon: '🎓', type: 'staff' },
];

interface Props {
  onSelectStall: (stall: Stall) => void;
  preferences?: { spiceLevel?: string; budgetMax?: string; preferredCuisines?: string[] } | null;
  onEditPreferences: () => void;
}

const StarRating = ({ rating }: { rating: number }) => {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <span className="text-yellow-400 text-sm">
      {'★'.repeat(full)}
      {half ? '½' : ''}
      {'☆'.repeat(5 - full - (half ? 1 : 0))}
    </span>
  );
};

export default function StallList({ onSelectStall, preferences, onEditPreferences }: Props) {
  const { isAuthenticated } = useAuth();
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set(['distance']));
  const [filters, setFilters] = useState<StallFilters>({
    search: '',
    sortBy: 'distance',
    cuisine: '',
    spiceLevel: '',
    maxPrice: 0,
    isStaffWindow: false,
    canteenId: '',
  });
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [currentTime, setCurrentTime] = useState<string>(() => {
    return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  });
  const [isPeakHour, setIsPeakHour] = useState<boolean>(() => {
    const now = new Date();
    const hour = now.getHours();
    return hour === 8 || hour === 12 || hour === 17;
  });
  const [peakLevel, setPeakLevel] = useState<number>(() => {
    const now = new Date();
    const hour = now.getHours();
    if (hour === 8 || hour === 12 || hour === 17) {
      return 100;
    } else {
      return 40;
    }
  });

  const fetchStalls = useCallback(async (f: StallFilters) => {
    setLoading(true);
    try {
      const res = await api.getStalls({
        canteenId: f.canteenId || undefined,
        cuisine: f.cuisine || undefined,
        spiceLevel: f.spiceLevel || undefined,
        maxPrice: f.maxPrice || undefined,
        isStaffWindow: f.isStaffWindow || undefined,
        search: f.search || undefined,
        sortBy: f.sortBy,
      });
      if (res.success) setStalls(res.data);
    } catch {
      toast.error('加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    api.getCanteens().then(r => { if (r.success) setCanteens(r.data); });
    fetchStalls(filters);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }));
      const hour = now.getHours();
      const isPeak = hour === 8 || hour === 12 || hour === 17;
      setIsPeakHour(isPeak);
      setPeakLevel(isPeak ? 100 : 40);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleQuickFilter = (qf: typeof QUICK_FILTERS[0]) => {
    const newActive = new Set(activeFilters);
    const newFilters = { ...filters };

    if (qf.type === 'sort') {
      newFilters.sortBy = qf.key as SortOption;
      newActive.delete('distance'); newActive.delete('rating');
      newActive.add(qf.key);
    } else if (qf.type === 'price') {
      if (newActive.has(qf.key)) { newFilters.maxPrice = 0; newActive.delete(qf.key); }
      else { newFilters.maxPrice = 20; newActive.add(qf.key); }
    } else if (qf.type === 'spice') {
      if (newActive.has(qf.key)) { newFilters.spiceLevel = ''; newActive.delete(qf.key); }
      else { newFilters.spiceLevel = qf.key; newActive.add(qf.key); }
    } else if (qf.type === 'cuisine') {
      if (newActive.has(qf.key)) { newFilters.cuisine = ''; newActive.delete(qf.key); }
      else { newFilters.cuisine = qf.key; newActive.add(qf.key); }
    } else if (qf.type === 'staff') {
      if (newActive.has(qf.key)) { newFilters.isStaffWindow = false; newActive.delete(qf.key); }
      else { newFilters.isStaffWindow = true; newActive.add(qf.key); }
    } else if (qf.type === 'feature') {
      if (newActive.has(qf.key)) { newActive.delete(qf.key); } else { newActive.add(qf.key); }
    }

    setActiveFilters(newActive);
    setFilters(newFilters);
    fetchStalls(newFilters);
  };

  const handleSearch = (val: string) => {
    setSearch(val);
    const newFilters = { ...filters, search: val };
    setFilters(newFilters);
    fetchStalls(newFilters);
  };

  useEffect(() => {
    if (!preferences) {
      api.getUserFavoriteIds().then(r => {
        if (r.success) {
          setFavorites(new Set(r.data));
        }
      });
    }
  }, [preferences]);

  const toggleFavorite = async (stallId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAuthenticated !== true) {
      toast.error('请先登录');
      return;
    }
    
    const newFavs = new Set(favorites);
    if (newFavs.has(stallId)) {
      const res = await api.removeFavorite(stallId);
      if (res.success) {
        newFavs.delete(stallId);
        setFavorites(newFavs);
        toast.info('已取消收藏');
      } else {
        toast.error('操作失败');
      }
    } else {
      const res = await api.addFavorite(stallId);
      if (res.success) {
        newFavs.add(stallId);
        setFavorites(newFavs);
        toast.success('已收藏');
      } else {
        toast.error('操作失败');
      }
    }
  };

  const matchesPreference = (stall: Stall) => {
    if (!preferences) return false;
    const spiceOk = !preferences.spiceLevel || stall.spiceLevel === 'none' || stall.spiceLevel === preferences.spiceLevel;
    const budgetOk = !preferences.budgetMax || Number(stall.priceMin) <= Number(preferences.budgetMax);
    return spiceOk && budgetOk;
  };

  const hasPreferences = preferences && (preferences.spiceLevel || preferences.budgetMax || (preferences.preferredCuisines && preferences.preferredCuisines.length > 0));

  return (
    <div>
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-primary via-primary to-secondary text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white translate-x-32 -translate-y-32" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-white -translate-x-16 translate-y-16" />
        </div>
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1">
                  <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                  <span className="text-xs font-medium">已定位</span>
                </div>
                <span className="text-white/70 text-sm">沁园食堂 · 一楼</span>
              </div>
              <h1 className="font-bold text-3xl md:text-4xl mb-1" style={{ fontFamily: 'Poppins, sans-serif' }}>今天吃什么？</h1>
              <p className="text-white/80 text-sm">为你找到 <span className="font-semibold text-white">{stalls.length}个</span> 符合偏好的档口</p>
            </div>
            <div className="flex-shrink-0">
              <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                <div className="flex items-center gap-3 mb-3">
                  <svg className="w-4 h-4 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-white/80 text-sm">{currentTime} · {isPeakHour ? '用餐高峰期' : '用餐低峰期'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-white/20 rounded-full h-2">
                    <div className={`${isPeakHour ? 'bg-destructive' : 'bg-accent'} h-2 rounded-full`} style={{ width: `${peakLevel}%` }} />
                  </div>
                  <span className="text-xs text-white/70">{isPeakHour ? '繁忙' : '清闲'}</span>
                </div>
                <p className="text-white/60 text-xs mt-2">{isPeakHour ? '建议错峰就餐，等待时间较短' : '现在是就餐好时机，无需等待'}</p>
              </div>
            </div>
          </div>
          {/* Search */}
          <div className="mt-6 relative">
            <input
              type="search"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="搜索档口名称、菜品、菜系..."
              className="w-full bg-white text-foreground placeholder-muted-foreground rounded-2xl px-5 py-3.5 pl-12 text-sm shadow-xl border-0 outline-none focus:ring-2 focus:ring-white/50"
            />
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </section>

      {/* Quick Filter Tags */}
      <section className="bg-card border-b border-border sticky top-16 z-40">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 py-3 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            {QUICK_FILTERS.map((qf) => (
              <button
                key={qf.key}
                onClick={() => handleQuickFilter(qf)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  activeFilters.has(qf.key)
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-background text-muted-foreground border border-border hover:border-primary hover:text-primary'
                }`}
              >
                <span>{qf.icon}</span>
                {qf.label}
              </button>
            ))}
            <button
              onClick={() => setShowMoreFilters(!showMoreFilters)}
              className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full bg-background text-muted-foreground text-sm font-medium border border-border hover:border-primary hover:text-primary transition-all duration-200"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
              更多筛选
            </button>
          </div>

          {/* More Filters Panel */}
          {showMoreFilters && (
            <div className="pb-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">食堂</label>
                <select
                  value={filters.canteenId}
                  onChange={(e) => {
                    const newF = { ...filters, canteenId: e.target.value };
                    setFilters(newF); fetchStalls(newF);
                  }}
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                >
                  <option value="">全部食堂</option>
                  {canteens.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">辣度</label>
                <select
                  value={filters.spiceLevel}
                  onChange={(e) => {
                    const newF = { ...filters, spiceLevel: e.target.value };
                    setFilters(newF); fetchStalls(newF);
                  }}
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                >
                  <option value="">全部</option>
                  {Object.entries(SPICE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">排序</label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => {
                    const newF = { ...filters, sortBy: e.target.value as SortOption };
                    setFilters(newF); fetchStalls(newF);
                  }}
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                >
                  <option value="distance">离我最近</option>
                  <option value="rating">评分最高</option>
                  <option value="price">价格最低</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">最高价格</label>
                <input
                  type="number"
                  value={filters.maxPrice || ''}
                  onChange={(e) => {
                    const newF = { ...filters, maxPrice: Number(e.target.value) };
                    setFilters(newF); fetchStalls(newF);
                  }}
                  placeholder="不限"
                  className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Preference Match Banner */}
        {hasPreferences && (
          <div className="mb-6 bg-accent/10 border border-accent/30 rounded-2xl px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">已根据你的偏好筛选</p>
              <p className="text-xs text-muted-foreground">
                {preferences?.spiceLevel ? SPICE_LABELS[preferences.spiceLevel] : ''}
                {preferences?.budgetMax ? ` · 预算到${preferences.budgetMax}元` : ''}
                {preferences?.preferredCuisines?.length ? ` · ${preferences.preferredCuisines.join('/')}` : ''}
              </p>
            </div>
            <button onClick={onEditPreferences} className="text-xs text-primary font-medium hover:underline">修改偏好</button>
          </div>
        )}

        {/* Stall Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="bg-card rounded-2xl border border-border overflow-hidden animate-pulse">
                <div className="h-44 bg-muted" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                  <div className="h-9 bg-muted rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : stalls.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🍴</div>
            <h3 className="font-semibold text-lg text-foreground mb-2">没有找到符合条件的档口</h3>
            <p className="text-muted-foreground text-sm">试试调整筛选条件</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {stalls.map((stall, idx) => (
              <div
                key={stall.id}
                onClick={() => onSelectStall(stall)}
                className={`group bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer ${
                  idx === 0 ? 'md:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className={`relative overflow-hidden ${idx === 0 ? 'h-52' : 'h-44'}`}>
                  <img
                    src={stall.coverImage || 'https://images.unsplash.com/photo-1562403492-454d4b075cac?w=600&q=80'}
                    alt={stall.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    {idx === 0 && <span className="bg-primary text-primary-foreground text-xs font-semibold px-2.5 py-1 rounded-full">🔥 热门</span>}
                    {matchesPreference(stall) && <span className="bg-accent text-white text-xs font-semibold px-2.5 py-1 rounded-full">✓ 符合偏好</span>}
                    {stall.isStaffWindow && <span className="bg-blue-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">🎓 教职工</span>}
                  </div>
                  <div className="absolute top-3 right-3">
                    <button
                      onClick={(e) => toggleFavorite(stall.id, e)}
                      className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-all"
                    >
                      <svg className={`w-4 h-4 ${favorites.has(stall.id) ? 'text-primary fill-primary' : 'text-muted-foreground'}`} fill={favorites.has(stall.id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="font-bold text-white text-lg leading-tight" style={{ fontFamily: 'Poppins, sans-serif' }}>{stall.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-white/80 text-xs">{stall.zone || `${stall.floor}楼`}</span>
                      <span className="text-white/60 text-xs">·</span>
                      <span className="text-white/80 text-xs flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        {stall.distanceMeters}m
                      </span>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1">
                      <StarRating rating={Number(stall.avgRating) || 0} />
                      <span className="font-semibold text-sm text-foreground">{Number(stall.avgRating).toFixed(1)}</span>
                      <span className="text-muted-foreground text-xs">({stall.reviewCount}条)</span>
                    </div>
                    <span className="font-mono text-sm font-medium text-primary">¥{stall.priceMin}-{stall.priceMax}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    <span className="bg-background text-muted-foreground text-xs px-2 py-0.5 rounded-full border border-border">{stall.cuisine}</span>
                    <span className="bg-background text-muted-foreground text-xs px-2 py-0.5 rounded-full border border-border">{SPICE_LABELS[stall.spiceLevel]}</span>
                    {stall.tags?.slice(0, 1).map(t => (
                      <span key={t} className="bg-background text-muted-foreground text-xs px-2 py-0.5 rounded-full border border-border">{t}</span>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); onSelectStall(stall); }}
                      className="flex-1 bg-primary text-primary-foreground text-sm font-semibold py-2.5 rounded-xl hover:opacity-90 transition-all duration-200 shadow-sm"
                    >
                      查看详情
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); onSelectStall(stall); }}
                      className="flex items-center gap-1.5 bg-background text-foreground text-sm font-medium py-2.5 px-3 rounded-xl border border-border hover:border-primary hover:text-primary transition-all duration-200"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                      导航
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Staff Peak Hours Section */}
        <div className="mt-10 mb-6">
          <h2 className="font-bold text-2xl text-foreground mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>📊 用餐参考 · 教职工专区</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-yellow-100 flex items-center justify-center">
                  <svg className="w-4 h-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h4 className="font-semibold text-sm text-foreground">沁园食堂人流趋势</h4>
              </div>
              <div className="space-y-2">
                {[{time:'11:30前',pct:'40%',color:'bg-accent',label:'较少'},{time:'12:00-12:30',pct:'100%',color:'bg-destructive',label:'高峰'},{time:'12:30后',pct:'60%',color:'bg-yellow-400',label:'适中'}].map(r => (
                  <div key={r.time} className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground w-20 flex-shrink-0">{r.time}</span>
                    <div className="flex-1 bg-muted rounded-full h-2">
                      <div className={`${r.color} h-2 rounded-full`} style={{ width: r.pct }} />
                    </div>
                    <span className={`text-xs font-medium ${r.color === 'bg-destructive' ? 'text-destructive' : r.color === 'bg-accent' ? 'text-accent' : 'text-yellow-500'}`}>{r.label}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-3">建议 11:30前 或 12:30后 就餐</p>
            </div>
            <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-sm">🎓</span>
                </div>
                <h4 className="font-semibold text-sm text-foreground">教职工优先窗口</h4>
              </div>
              <div className="space-y-2">
                {[{name:'沁园食堂 · 教工专区',loc:'二楼东侧 · 独立通道'},{name:'润园食堂 · 教工餐厅',loc:'三楼 · 安静环境'}].map(w => (
                  <div key={w.name} className="flex items-center gap-2 bg-background rounded-xl p-2.5">
                    <div className="w-2 h-2 bg-accent rounded-full flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-foreground">{w.name}</p>
                      <p className="text-xs text-muted-foreground">{w.loc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center">
                  <span className="text-sm">🪑</span>
                </div>
                <h4 className="font-semibold text-sm text-foreground">座位容量参考</h4>
              </div>
              <div className="space-y-2">
                {[{name:'沁园食堂一楼',seats:'约320座'},{name:'沁园食堂二楼',seats:'约180座'},{name:'润园食堂',seats:'约450座'}].map(s => (
                  <div key={s.name} className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">{s.name}</span>
                    <span className="text-xs font-semibold text-foreground">{s.seats}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
