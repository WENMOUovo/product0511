import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import type { Stall, StallPhoto, ReviewWithUser } from '../../types';
import * as api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatTimeAgo } from '../../lib/datetime';

const DEMO_STALL_ID = 'stall-1';

interface Props {
  onViewStall?: (stall: Stall) => void;
}

export default function OwnerDashboard({ onViewStall }: Props) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [stall, setStall] = useState<Stall | null>(null);
  const [photos, setPhotos] = useState<StallPhoto[]>([]);
  const [reviews, setReviews] = useState<ReviewWithUser[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'photos' | 'reviews'>('overview');
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      Promise.resolve().then(() => setLoading(false));
      return;
    }
    Promise.all([
      api.getStallById(DEMO_STALL_ID),
      api.getAllStallPhotos(DEMO_STALL_ID),
      api.getStallReviews(DEMO_STALL_ID),
    ]).then(([stallRes, photosRes, reviewsRes]) => {
      if (stallRes.success) setStall(stallRes.data);
      if (photosRes.success) setPhotos(photosRes.data);
      if (reviewsRes.success) setReviews(reviewsRes.data);
    }).finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleApprovePhoto = async (photoId: string) => {
    const res = await api.approvePhoto(photoId);
    if (res.success) {
      setPhotos(prev => prev.map(p => p.id === photoId ? { ...p, isApproved: true } : p));
      toast.success('照片已审核通过');
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    const res = await api.deletePhoto(photoId);
    if (res.success) {
      setPhotos(prev => prev.filter(p => p.id !== photoId));
      toast.success('照片已删除');
    }
  };

  const handleReply = async (reviewId: string) => {
    const reply = replyText[reviewId];
    if (!reply?.trim()) { toast.error('请输入回复内容'); return; }
    const res = await api.replyToReview(reviewId, reply);
    if (res.success) {
      setReviews(prev => prev.map(r => r.review.id === reviewId ? { ...r, review: res.data } : r));
      setReplyingTo(null);
      setReplyText(prev => ({ ...prev, [reviewId]: '' }));
      toast.success('回复已发布');
    }
  };

  const handlePinReview = async (reviewId: string, isPinned: boolean) => {
    const res = await api.pinReview(reviewId, isPinned);
    if (res.success) {
      setReviews(prev => prev.map(r => r.review.id === reviewId ? { ...r, review: res.data } : r));
      toast.success(isPinned ? '已置顶评价' : '已取消置顶');
    }
  };

  const timeAgo = (dateStr: string) => formatTimeAgo(dateStr, 'zh-CN');

  if (!isAuthenticated) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="text-6xl mb-4">🏪</div>
        <h3 className="font-semibold text-xl text-foreground mb-2">档口经营者后台</h3>
        <p className="text-muted-foreground text-sm mb-6">登录账号后管理你的档口</p>
        <button onClick={() => navigate('/login')} className="bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-xl hover:opacity-90 transition-all shadow-md">立即登录</button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-48" />
          <div className="h-32 bg-muted rounded-2xl" />
          <div className="h-64 bg-muted rounded-2xl" />
        </div>
      </div>
    );
  }

  const pendingPhotos = photos.filter(p => !p.isApproved);
  const approvedPhotos = photos.filter(p => p.isApproved);
  const avgRating = reviews.length > 0 ? (reviews.reduce((s, r) => s + r.review.rating, 0) / reviews.length).toFixed(1) : '0.0';

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-bold text-3xl text-foreground" style={{ fontFamily: 'Poppins, sans-serif' }}>经营者后台</h1>
        <p className="text-muted-foreground mt-1">{stall?.name || '我的档口'} · 管理中心</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: '总评价', value: reviews.length, icon: '📝', color: 'text-primary' },
          { label: '平均评分', value: avgRating, icon: '⭐', color: 'text-yellow-500' },
          { label: '已上传照片', value: approvedPhotos.length, icon: '📸', color: 'text-accent' },
          { label: '待审核照片', value: pendingPhotos.length, icon: '⏳', color: 'text-secondary' },
        ].map(stat => (
          <div key={stat.label} className="bg-card rounded-2xl border border-border p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xl">{stat.icon}</span>
              <span className="text-xs text-muted-foreground">{stat.label}</span>
            </div>
            <p className={`font-bold text-2xl ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted rounded-xl p-1 mb-6">
        {(['overview', 'photos', 'reviews'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab === 'overview' ? '概览' : tab === 'photos' ? `照片管理(${photos.length})` : `评价管理(${reviews.length})`}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && stall && (
        <div className="space-y-6">
          {/* Stall Info Card */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
            <div className="flex items-start gap-4">
              {stall.coverImage && (
                <img src={stall.coverImage} alt={stall.name} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
              )}
              <div className="flex-1">
                <h3 className="font-bold text-lg text-foreground">{stall.name}</h3>
                <p className="text-muted-foreground text-sm mt-1">{stall.description}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="bg-background text-muted-foreground text-xs px-2 py-1 rounded-full border border-border">{stall.cuisine}</span>
                  <span className="bg-background text-muted-foreground text-xs px-2 py-1 rounded-full border border-border">¥{stall.priceMin}-{stall.priceMax}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${stall.isOpen ? 'bg-accent/10 text-accent' : 'bg-destructive/10 text-destructive'}`}>
                    {stall.isOpen ? '营业中' : '已歇业'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => onViewStall?.(stall)}
                className="text-sm text-primary font-medium hover:underline flex-shrink-0"
              >
                查看档口
              </button>
            </div>
          </div>

          {/* Recent Reviews */}
          <div className="bg-card rounded-2xl border border-border p-5 shadow-sm">
            <h3 className="font-semibold text-base text-foreground mb-4">最新评价</h3>
            {reviews.slice(0, 3).map(({ review, userName }) => (
              <div key={review.id} className="flex items-start gap-3 py-3 border-b border-border last:border-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                  {(userName || '匿')[0]}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">{userName || '匿名'}</span>
                    <span className="text-yellow-400 text-xs">{'★'.repeat(review.rating)}</span>
                    <span className="text-muted-foreground text-xs">{timeAgo(review.createdAt)}</span>
                  </div>
                  {review.content && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{review.content}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'photos' && (
        <div className="space-y-6">
          {pendingPhotos.length > 0 && (
            <div>
              <h3 className="font-semibold text-base text-foreground mb-3">待审核照片 ({pendingPhotos.length})</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {pendingPhotos.map(photo => (
                  <div key={photo.id} className="relative group">
                    <div className="aspect-square rounded-xl overflow-hidden">
                      <img src={photo.url} alt={photo.caption || ''} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute inset-0 bg-black/50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleApprovePhoto(photo.id)}
                        className="bg-accent text-white text-xs px-3 py-1.5 rounded-lg font-medium"
                      >
                        通过
                      </button>
                      <button
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="bg-destructive text-white text-xs px-3 py-1.5 rounded-lg font-medium"
                      >
                        删除
                      </button>
                    </div>
                    <div className="absolute top-2 left-2 bg-yellow-400 text-white text-xs px-1.5 py-0.5 rounded-full">待审</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-semibold text-base text-foreground mb-3">已上线照片 ({approvedPhotos.length})</h3>
            {approvedPhotos.length === 0 ? (
              <p className="text-muted-foreground text-sm">还没有已审核的照片</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {approvedPhotos.map(photo => (
                  <div key={photo.id} className="relative group">
                    <div className="aspect-square rounded-xl overflow-hidden">
                      <img src={photo.url} alt={photo.caption || ''} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute inset-0 bg-black/50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="bg-destructive text-white text-xs px-3 py-1.5 rounded-lg font-medium"
                      >
                        删除
                      </button>
                    </div>
                    {photo.caption && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs px-2 py-1 rounded-b-xl">{photo.caption}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">还没有评价</div>
          ) : (
            reviews.map(({ review, userName }) => (
              <div key={review.id} className="bg-card rounded-2xl border border-border p-5 shadow-sm">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center text-white font-semibold flex-shrink-0">
                    {(userName || '匿')[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-sm text-foreground">{userName || '匿名用户'}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400 text-sm">{'★'.repeat(review.rating)}</span>
                          <span className="text-muted-foreground text-xs">{timeAgo(review.createdAt)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handlePinReview(review.id, !review.isPinned)}
                          className={`text-xs px-2 py-1 rounded-lg border transition-all ${
                            review.isPinned ? 'bg-primary/10 text-primary border-primary/20' : 'border-border text-muted-foreground hover:border-primary hover:text-primary'
                          }`}
                        >
                          {review.isPinned ? '取消置顶' : '置顶'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {review.content && <p className="text-sm text-foreground mb-3 leading-relaxed">{review.content}</p>}

                {review.ownerReply ? (
                  <div className="bg-background rounded-xl p-3 border-l-4 border-primary">
                    <p className="text-xs font-semibold text-primary mb-1">我的回复：</p>
                    <p className="text-xs text-muted-foreground">{review.ownerReply}</p>
                  </div>
                ) : (
                  <div>
                    {replyingTo === review.id ? (
                      <div className="space-y-2">
                        <textarea
                          value={replyText[review.id] || ''}
                          onChange={(e) => setReplyText(prev => ({ ...prev, [review.id]: e.target.value }))}
                          rows={2}
                          placeholder="回复该评价..."
                          className="w-full bg-background border border-border rounded-xl px-3 py-2 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-primary resize-none"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleReply(review.id)}
                            className="bg-primary text-primary-foreground text-xs font-semibold px-4 py-2 rounded-lg hover:opacity-90"
                          >
                            发布回复
                          </button>
                          <button
                            onClick={() => setReplyingTo(null)}
                            className="text-xs text-muted-foreground px-4 py-2 rounded-lg border border-border hover:border-primary"
                          >
                            取消
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setReplyingTo(review.id)}
                        className="text-xs text-primary font-medium hover:underline"
                      >
                        回复该评价
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
