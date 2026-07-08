import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import type { Stall, StallPhoto, SignatureDish, ReviewWithUser } from '../../types';
import * as api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { formatTimeAgo } from '../../lib/datetime';

const SPICE_LABELS: Record<string, string> = {
  none: '不辣', mild: '微辣', medium: '中辣', hot: '大辣', extra_hot: '变态辣',
};

const REVIEW_TAGS = ['份量大', '上菜快', '味道好', '性价比高', '干净卫生', '服务好', '高峰期稍慢', '不辣可选'];

interface Props {
  stall: Stall;
  onBack: () => void;
  onNavigate: () => void;
}

const StarRating = ({ rating }: { rating: number }) => (
  <span className="text-yellow-400">
    {[1,2,3,4,5].map(i => (
      <span key={i}>{i <= Math.round(rating) ? '★' : '☆'}</span>
    ))}
  </span>
);

const InteractiveStars = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => (
  <div className="flex gap-1">
    {[1,2,3,4,5].map(i => (
      <button
        key={i}
        type="button"
        onClick={() => onChange(i)}
        className={`text-2xl transition-transform hover:scale-110 ${i <= value ? 'text-yellow-400' : 'text-border'}`}
      >
        ★
      </button>
    ))}
  </div>
);

export default function StallDetail({ stall, onBack, onNavigate }: Props) {
  const { isAuthenticated } = useAuth();
  const [photos, setPhotos] = useState<StallPhoto[]>([]);
  const [dishes, setDishes] = useState<SignatureDish[]>([]);
  const [reviews, setReviews] = useState<ReviewWithUser[]>([]);
  const [reviewSort, setReviewSort] = useState('latest');
  const [activePhoto, setActivePhoto] = useState(0);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewContent, setReviewContent] = useState('');
  const [reviewTags, setReviewTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'reviews' | 'photos'>('info');
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  useEffect(() => {
    api.getStallPhotos(stall.id).then(r => { if (r.success) setPhotos(r.data); });
    api.getSignatureDishes(stall.id).then(r => { if (r.success) setDishes(r.data); });
    api.getStallReviews(stall.id, reviewSort).then(r => { if (r.success) setReviews(r.data); });
    if (isAuthenticated) {
      api.getUserFavoriteIds().then(r => { if (r.success) setIsFavorite(r.data.includes(stall.id)); });
    }
  }, [stall.id, isAuthenticated]);

  useEffect(() => {
    api.getStallReviews(stall.id, reviewSort).then(r => { if (r.success) setReviews(r.data); });
  }, [reviewSort]);

  const handleLikeReview = async (reviewId: string) => {
    if (isAuthenticated !== true) { toast.error('请先登录'); return; }
    const res = await api.likeReview(reviewId);
    if (res.success) {
      setReviews(prev => prev.map(r => r.review.id === reviewId ? { ...r, review: res.data } : r));
    }
  };

  const handleToggleFavorite = async () => {
    if (isAuthenticated === false) { toast.error('请先登录'); return; }
    if (isAuthenticated === null) { toast.error('正在验证身份...'); return; }
    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        const res = await api.removeFavorite(stall.id);
        if (res.success) {
          setIsFavorite(false);
          toast.success('已取消收藏');
        } else {
          toast.error(res.message || '取消收藏失败');
        }
      } else {
        const res = await api.addFavorite(stall.id);
        if (res.success) {
          setIsFavorite(true);
          toast.success('已添加收藏');
        } else {
          toast.error(res.message || '添加收藏失败');
        }
      }
    } catch (error) {
      console.error('收藏操作失败:', error);
      toast.error('网络错误，请重试');
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleRecommendDish = async (dishId: string) => {
    if (isAuthenticated !== true) { toast.error('请先登录'); return; }
    const res = await api.recommendDish(dishId);
    if (res.success) {
      setDishes(prev => prev.map(d => d.id === dishId ? res.data : d));
      toast.success('已推荐！');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAuthenticated !== true) { toast.error('请先登录再发表评价'); return; }
    setSubmitting(true);
    try {
      const res = await api.createReview(stall.id, { rating: reviewRating, content: reviewContent, tags: reviewTags });
      if (res.success) {
        toast.success('评价发布成功！');
        setReviewContent('');
        setReviewTags([]);
        setReviewRating(5);
        api.getStallReviews(stall.id, reviewSort).then(r => { if (r.success) setReviews(r.data); });
      } else {
        toast.error(res.message || '发布失败');
      }
    } catch {
      toast.error('网络错误');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleReviewTag = (tag: string) => {
    setReviewTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const displayPhotos = photos.length > 0 ? photos : [
    { id: '1', url: stall.coverImage || 'https://images.unsplash.com/photo-1562403492-454d4b075cac?w=800&q=80', caption: '档口门面', photoType: 'storefront' as const, stallId: stall.id, uploadedBy: 'system', isApproved: true, createdAt: '' },
  ];

  const timeAgo = (dateStr: string) => formatTimeAgo(dateStr, 'zh-CN');

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="sticky top-16 z-30 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 py-3">
            <button onClick={onBack} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-sm font-medium">返回列表</span>
            </button>
            <span className="text-muted-foreground">/</span>
            <span className="text-sm font-semibold text-foreground truncate">{stall.name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Photo Gallery */}
        <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-md mb-6">
          <div className="relative">
            {displayPhotos.length >= 4 && !showAllPhotos ? (
              <div className="grid grid-cols-4 gap-1 h-72">
                <div className="col-span-2 row-span-2 relative overflow-hidden cursor-pointer" onClick={() => setActivePhoto(0)}>
                  <img src={displayPhotos[0]?.url} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </div>
                {displayPhotos.slice(1, 4).map((p, i) => (
                  <div key={p.id} className="relative overflow-hidden cursor-pointer" onClick={() => setActivePhoto(i + 1)}>
                    <img src={p.url} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                    {i === 2 && displayPhotos.length > 4 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center cursor-pointer" onClick={() => setShowAllPhotos(true)}>
                        <span className="text-white font-semibold text-sm">+{displayPhotos.length - 4}张</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="relative h-72 overflow-hidden">
                <img src={displayPhotos[activePhoto]?.url || stall.coverImage} alt="" className="w-full h-full object-cover" />
                {displayPhotos.length > 1 && (
                  <>
                    <button onClick={() => setActivePhoto(p => (p - 1 + displayPhotos.length) % displayPhotos.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center">‹</button>
                    <button onClick={() => setActivePhoto(p => (p + 1) % displayPhotos.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center">›</button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
                      {displayPhotos.map((_, i) => <div key={i} className={`w-1.5 h-1.5 rounded-full ${i === activePhoto ? 'bg-white' : 'bg-white/50'}`} />)}
                    </div>
                  </>
                )}
              </div>
            )}
            <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full">
              共{displayPhotos.length}张
            </div>
          </div>

          {/* Stall Info */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Info */}
              <div className="lg:col-span-2">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="font-bold text-2xl text-foreground" style={{ fontFamily: 'Poppins, sans-serif' }}>{stall.name}</h2>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <div className="flex items-center gap-1">
                        <StarRating rating={Number(stall.avgRating) || 0} />
                        <span className="font-bold text-lg text-foreground">{Number(stall.avgRating).toFixed(1)}</span>
                      </div>
                      <span className="text-muted-foreground text-sm">{stall.reviewCount}条评价</span>
                      {stall.isStaffWindow && <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-0.5 rounded-full">🎓 教职工窗口</span>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-2xl text-primary">¥{Math.round((Number(stall.priceMin) + Number(stall.priceMax)) / 2)}</p>
                    <p className="text-muted-foreground text-xs">人均消费</p>
                  </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                  {[
                    { label: '距离', value: `${stall.distanceMeters}m` },
                    { label: '步行', value: `${Math.ceil((stall.distanceMeters || 0) / 80)}分钟` },
                    { label: '楼层', value: `${stall.floor}楼` },
                    { label: '状态', value: stall.isOpen ? '营业中' : '已歇业' },
                  ].map(item => (
                    <div key={item.label} className="bg-background rounded-xl p-3 text-center">
                      <p className="text-primary font-bold text-lg">{item.value}</p>
                      <p className="text-muted-foreground text-xs">{item.label}</p>
                    </div>
                  ))}
                </div>

                {/* Tabs */}
                <div className="flex gap-1 bg-muted rounded-xl p-1 mb-5">
                  {(['info', 'reviews', 'photos'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeTab === tab ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {tab === 'info' ? '基本信息' : tab === 'reviews' ? `评价(${reviews.length})` : '图片墙'}
                    </button>
                  ))}
                </div>

                {activeTab === 'info' && (
                  <div>
                    {/* Signature Dishes */}
                    {dishes.length > 0 && (
                      <div className="mb-5">
                        <h4 className="font-semibold text-base text-foreground mb-3">🏆 招牌推荐</h4>
                        <div className="space-y-2">
                          {dishes.map(dish => (
                            <div key={dish.id} className="flex items-center gap-3 bg-background rounded-xl p-3">
                              {dish.imageUrl && (
                                <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                                  <img src={dish.imageUrl} alt={dish.name} className="w-full h-full object-cover" />
                                </div>
                              )}
                              <div className="flex-1">
                                <p className="font-medium text-sm text-foreground">{dish.name}</p>
                                <p className="text-xs text-muted-foreground">推荐 <span className="text-primary font-semibold">{dish.recommendCount}次</span> · {dish.keywords?.join('、')}</p>
                              </div>
                              <button
                                onClick={() => handleRecommendDish(dish.id)}
                                className="text-xs bg-card border border-border px-2 py-1 rounded-lg hover:border-accent hover:text-accent transition-all"
                              >
                                👍 {dish.recommendCount}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Tags */}
                    {stall.features && stall.features.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-5">
                        {stall.features.map(f => (
                          <span key={f} className="bg-primary/10 text-primary text-xs font-medium px-3 py-1 rounded-full">{f}</span>
                        ))}
                      </div>
                    )}

                    {/* Business Hours */}
                    <div className="bg-background rounded-xl p-4">
                      <h4 className="font-semibold text-sm text-foreground mb-2">⏰ 营业时间</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className="text-muted-foreground text-xs">工作日</p>
                          <p className="font-medium text-foreground">{stall.businessHoursWeekday || '10:30-13:30 / 16:30-19:30'}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground text-xs">周末</p>
                          <p className="font-medium text-foreground">{stall.businessHoursWeekend || '11:00-14:00'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div>
                    {/* Sort */}
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-base text-foreground">用户评价</h4>
                      <select
                        value={reviewSort}
                        onChange={(e) => setReviewSort(e.target.value)}
                        className="text-sm border border-border rounded-xl px-3 py-2 bg-card text-foreground outline-none focus:border-primary cursor-pointer"
                      >
                        <option value="latest">最新</option>
                        <option value="likes">最热</option>
                        <option value="rating">最高分</option>
                      </select>
                    </div>

                    {reviews.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground text-sm">还没有评价，成为第一个评价的人吧！</div>
                    ) : (
                      <div className="space-y-4">
                        {reviews.map(({ review, userName }) => (
                          <div key={review.id} className="bg-background rounded-2xl p-4">
                            <div className="flex items-start gap-3 mb-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center text-white font-semibold flex-shrink-0">
                                {(userName || '匿')[0]}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="font-semibold text-sm text-foreground">{userName || '匿名用户'}</p>
                                    <div className="flex items-center gap-2">
                                      <StarRating rating={review.rating} />
                                      <span className="text-muted-foreground text-xs">{timeAgo(review.createdAt)}</span>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => handleLikeReview(review.id)}
                                    className="text-xs text-muted-foreground hover:text-primary transition-colors"
                                  >
                                    👍 {review.likes}
                                  </button>
                                </div>
                              </div>
                            </div>
                            {review.content && <p className="text-sm text-foreground mb-3 leading-relaxed">{review.content}</p>}
                            {review.photos && review.photos.length > 0 && (
                              <div className="flex gap-2 mb-3">
                                {review.photos.map((p, i) => (
                                  <img key={i} src={p} alt="" className="w-20 h-20 rounded-xl object-cover cursor-pointer hover:opacity-90" />
                                ))}
                              </div>
                            )}
                            {review.tags && review.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-3">
                                {review.tags.map(t => (
                                  <span key={t} className="bg-card text-muted-foreground text-xs px-2 py-0.5 rounded-full border border-border">{t}</span>
                                ))}
                              </div>
                            )}
                            {review.ownerReply && (
                              <div className="bg-card rounded-xl p-3 border-l-4 border-primary">
                                <p className="text-xs font-semibold text-primary mb-1">档主回复：</p>
                                <p className="text-xs text-muted-foreground">{review.ownerReply}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Write Review */}
                    <div className="mt-6 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl border border-primary/20 p-5">
                      <h4 className="font-semibold text-base text-foreground mb-1">分享你的用餐体验</h4>
                      <p className="text-sm text-muted-foreground mb-4">帮助学弟学妹做出更好的选择 🍜</p>
                      <form onSubmit={handleSubmitReview} className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1">综合评分</label>
                          <InteractiveStars value={reviewRating} onChange={setReviewRating} />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-foreground mb-1">评价内容（选填）</label>
                          <textarea
                            value={reviewContent}
                            onChange={(e) => setReviewContent(e.target.value)}
                            rows={3}
                            placeholder="分享你的真实感受，帮助其他同学做决定..."
                            className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-primary resize-none transition-colors"
                          />
                        </div>
                        <div className="flex items-center justify-between flex-wrap gap-3">
                          <div className="flex flex-wrap gap-2">
                            {REVIEW_TAGS.map(tag => (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => toggleReviewTag(tag)}
                                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                                  reviewTags.includes(tag)
                                    ? 'bg-primary text-primary-foreground border-primary'
                                    : 'bg-card border-border hover:border-primary hover:text-primary'
                                }`}
                              >
                                + {tag}
                              </button>
                            ))}
                          </div>
                          <button
                            type="submit"
                            disabled={submitting}
                            className="bg-primary text-primary-foreground text-sm font-semibold px-6 py-2.5 rounded-xl hover:opacity-90 transition-all duration-200 shadow-sm disabled:opacity-60"
                          >
                            {submitting ? '发布中...' : '发布评价'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {activeTab === 'photos' && (
                  <div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {displayPhotos.map((p, i) => (
                        <div key={p.id} className="relative aspect-square rounded-xl overflow-hidden cursor-pointer" onClick={() => { setActivePhoto(i); setActiveTab('info'); }}>
                          <img src={p.url} alt={p.caption || ''} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                          {p.caption && (
                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs px-2 py-1">{p.caption}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Navigation */}
              <div className="space-y-4">
                {/* Floor Map */}
                <div className="bg-background rounded-2xl p-4">
                  <h4 className="font-semibold text-sm text-foreground mb-3">📍 楼层位置</h4>
                  <div className="relative bg-card rounded-xl overflow-hidden border border-border h-40">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="relative">
                        <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow-lg">
                          <div className="w-2 h-2 bg-white rounded-full" />
                        </div>
                        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-primary text-white text-xs px-2 py-1 rounded-lg whitespace-nowrap">{stall.name}</div>
                      </div>
                    </div>
                    <div className="absolute bottom-2 right-2 bg-card/90 text-xs px-2 py-1 rounded-lg text-muted-foreground">{stall.zone || `${stall.floor}楼`}</div>
                  </div>
                </div>

                {/* Navigation Guide */}
                <div className="bg-background rounded-2xl p-4">
                  <h4 className="font-semibold text-sm text-foreground mb-3">🗺️ 步行路线</h4>
                  <div className="space-y-2">
                    {[
                      { step: 1, text: `从当前位置直走${Math.ceil((stall.distanceMeters || 0) / 3)}米` },
                      { step: 2, text: '在指示牌处转入食堂' },
                      { step: '✓', text: `左手边即是${stall.name}` },
                    ].map(s => (
                      <div key={s.step} className="flex items-start gap-2">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-xs ${
                          s.step === '✓' ? 'bg-accent' : 'bg-primary'
                        }`}>{s.step}</div>
                        <p className="text-xs text-foreground">{s.text}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <button
                  onClick={onNavigate}
                  className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-xl hover:opacity-90 transition-all duration-200 shadow-md flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  开始导航
                </button>
                <button
                  onClick={handleToggleFavorite}
                  disabled={favoriteLoading}
                  className={`w-full font-semibold py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 ${
                    isFavorite
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : 'bg-card text-foreground border border-border hover:border-red-500 hover:text-red-500'
                  }`}
                >
                  <svg className="w-4 h-4" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  {favoriteLoading ? '处理中...' : isFavorite ? '已收藏' : '收藏'}
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className="w-full bg-card text-foreground font-semibold py-3 rounded-xl border border-border hover:border-primary hover:text-primary transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  写评价
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
