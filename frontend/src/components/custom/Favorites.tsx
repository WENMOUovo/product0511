import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import type { Stall } from '../../types';
import * as api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatTimeAgo } from '../../lib/datetime';

const SPICE_LABELS: Record<string, string> = {
  none: '不辣',
  mild: '微辣',
  medium: '中辣',
  hot: '大辣',
  extra_hot: '变态辣',
};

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

interface Props {
  onSelectStall: (stall: Stall) => void;
}

export default function Favorites({ onSelectStall }: Props) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<api.FavoriteWithStall[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    api.getUserFavorites().then(r => {
      if (r.success) {
        setFavorites(r.data);
      } else {
        toast.error('加载收藏失败');
      }
    }).finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleRemoveFavorite = async (stallId: string) => {
    setRemovingId(stallId);
    const res = await api.removeFavorite(stallId);
    if (res.success) {
      setFavorites(prev => prev.filter(f => f.stall.id !== stallId));
      toast.success('已取消收藏');
    } else {
      toast.error('操作失败');
    }
    setRemovingId(null);
  };

  const handleSelectStall = (stall: Stall) => {
    onSelectStall(stall);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="text-6xl mb-4">❤️</div>
        <h3 className="font-semibold text-xl text-foreground mb-2">登录后查看收藏夹</h3>
        <p className="text-muted-foreground text-sm mb-6">登录账号后可收藏您喜欢的档口</p>
        <button
          onClick={() => navigate('/login')}
          className="bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-xl hover:opacity-90 transition-all shadow-md"
        >
          立即登录
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-40 bg-muted rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-bold text-3xl text-foreground" style={{ fontFamily: 'Poppins, sans-serif' }}>
          ❤️ 我的收藏
        </h1>
        <p className="text-muted-foreground mt-1">共 {favorites.length} 个收藏档口</p>
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="font-semibold text-xl text-foreground mb-2">还没有收藏</h3>
          <p className="text-muted-foreground text-sm mb-6">去发现美味档口，收藏您喜欢的餐厅吧！</p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-xl hover:opacity-90 transition-all shadow-md"
          >
            去发现
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {favorites.map(fav => (
            <div
              key={fav.favoriteId}
              className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
              onClick={() => handleSelectStall(fav.stall)}
            >
              <div className="relative h-36 bg-gradient-to-br from-primary/20 to-secondary/20">
                {fav.stall.coverImage ? (
                  <img
                    src={fav.stall.coverImage}
                    alt={fav.stall.name}
                    className="w-full h-full object-cover"
                    onError={e => {
                      (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300x200?text=档口图片';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                    <span className="text-4xl">🍽️</span>
                  </div>
                )}
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFavorite(fav.stall.id);
                  }}
                  disabled={removingId === fav.stall.id}
                  className={`absolute top-2 right-2 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white ${
                    removingId === fav.stall.id ? 'animate-pulse' : ''
                  }`}
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                </button>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-foreground line-clamp-1">{fav.stall.name}</h3>
                  <StarRating rating={Number(fav.stall.avgRating) || 0} />
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                  <span className="px-2 py-0.5 bg-muted rounded-full">{fav.stall.cuisine}</span>
                  <span>{SPICE_LABELS[fav.stall.spiceLevel]}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    ¥{fav.stall.priceMin} - ¥{fav.stall.priceMax}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatTimeAgo(fav.favoritedAt, 'zh-CN')} 收藏
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}