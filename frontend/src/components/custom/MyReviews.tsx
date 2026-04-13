import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import type { ReviewWithStall } from '../../types';
import * as api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatTimeAgo } from '../../lib/datetime';

const StarRating = ({ rating }: { rating: number }) => (
  <span className="text-yellow-400">
    {[1,2,3,4,5].map(i => <span key={i}>{i <= rating ? '★' : '☆'}</span>)}
  </span>
);

interface Props {
  onViewStall?: (stallId: string) => void;
}

export default function MyReviews({ onViewStall }: Props) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [reviews, setReviews] = useState<ReviewWithStall[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      Promise.resolve().then(() => setLoading(false));
      return;
    }
    api.getMyReviews().then(r => {
      if (r.success) setReviews(r.data);
      else toast.error('加载失败');
    }).finally(() => setLoading(false));
  }, [isAuthenticated]);

  const timeAgo = (dateStr: string) => formatTimeAgo(dateStr, 'zh-CN');

  if (!isAuthenticated) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="text-6xl mb-4">📝</div>
        <h3 className="font-semibold text-xl text-foreground mb-2">登录后查看我的评价</h3>
        <p className="text-muted-foreground text-sm mb-6">登录账号后可查看和管理你的所有评价</p>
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
          {[1,2,3].map(i => <div key={i} className="h-40 bg-muted rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-bold text-3xl text-foreground" style={{ fontFamily: 'Poppins, sans-serif' }}>我的评价</h1>
        <p className="text-muted-foreground mt-1">共 {reviews.length} 条评价</p>
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🍴</div>
          <h3 className="font-semibold text-xl text-foreground mb-2">还没有评价</h3>
          <p className="text-muted-foreground text-sm mb-6">去尝尝各个档口，分享你的用餐体验吧！</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(({ review, stallName }) => (
            <div key={review.id} className="bg-card rounded-2xl border border-border p-5 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-base text-foreground">{stallName || '未知档口'}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <StarRating rating={review.rating} />
                    <span className="text-muted-foreground text-xs">{timeAgo(review.createdAt)}</span>
                    {review.isPinned && <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">📌 置顶</span>}
                  </div>
                </div>
                <button
                  onClick={() => onViewStall?.(review.stallId)}
                  className="text-xs text-primary font-medium hover:underline"
                >
                  查看档口
                </button>
              </div>

              {review.content && (
                <p className="text-sm text-foreground mb-3 leading-relaxed">{review.content}</p>
              )}

              {review.photos && review.photos.length > 0 && (
                <div className="flex gap-2 mb-3">
                  {review.photos.map((p, i) => (
                    <img key={i} src={p} alt="" className="w-20 h-20 rounded-xl object-cover" />
                  ))}
                </div>
              )}

              {review.tags && review.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {review.tags.map(t => (
                    <span key={t} className="bg-background text-muted-foreground text-xs px-2 py-0.5 rounded-full border border-border">{t}</span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span>👍 {review.likes} 人认为有用</span>
              </div>

              {review.ownerReply && (
                <div className="mt-3 bg-background rounded-xl p-3 border-l-4 border-primary">
                  <p className="text-xs font-semibold text-primary mb-1">档主回复：</p>
                  <p className="text-xs text-muted-foreground">{review.ownerReply}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
