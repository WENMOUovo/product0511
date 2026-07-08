import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import type { StallPhoto, Stall, Canteen } from '../../types';
import * as api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { formatTimeAgo } from '../../lib/datetime';

interface PhotoWithStall extends StallPhoto {
  stallName?: string;
  canteenName?: string;
}

const PHOTO_TYPES: { value: string; label: string }[] = [
  { value: 'storefront', label: '门面照' },
  { value: 'dining_area', label: '就餐区' },
  { value: 'signature_dish', label: '招牌菜' },
  { value: 'general', label: '普通照片' },
];

export default function AdminPhotoManagement() {
  const { isAuthenticated } = useAuth();
  const [user, setUser] = useState<{ role?: string } | null>(null);
  const [photos, setPhotos] = useState<PhotoWithStall[]>([]);
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'all'>('pending');
  const [selectedCanteen, setSelectedCanteen] = useState<string>('');
  const [selectedStall, setSelectedStall] = useState<string>('');

  const [editPhoto, setEditPhoto] = useState<PhotoWithStall | null>(null);
  const [editCaption, setEditCaption] = useState('');
  const [editPhotoType, setEditPhotoType] = useState('general');
  const [editSortOrder, setEditSortOrder] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    api.getCurrentUser().then(r => {
      if (r.success) setUser({ role: r.data.role });
    });
    Promise.all([
      api.getCanteens(),
      api.getStalls(),
    ]).then(([canteensRes, stallsRes]) => {
      if (canteensRes.success) setCanteens(canteensRes.data);
      if (stallsRes.success) setStalls(stallsRes.data);
    }).finally(() => setLoading(false));
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') return;
    fetchAllPhotos();
  }, [filter, selectedCanteen, selectedStall, isAuthenticated, user]);

  const fetchAllPhotos = async () => {
    setLoading(true);
    try {
      const allPhotos: PhotoWithStall[] = [];
      const stallList = selectedStall ? stalls.filter(s => s.id === selectedStall) : stalls;

      for (const stall of stallList) {
        const res = await api.adminGetStallPhotos(stall.id);
        if (res.success) {
          const canteen = canteens.find(c => c.id === stall.canteenId);
          const photosWithInfo = res.data.map(photo => ({
            ...photo,
            stallName: stall.name,
            canteenName: canteen?.name || '未知食堂',
          }));
          allPhotos.push(...photosWithInfo);
        }
      }

      let filtered = allPhotos;
      if (filter === 'pending') {
        filtered = allPhotos.filter(p => !p.isApproved);
      } else if (filter === 'approved') {
        filtered = allPhotos.filter(p => p.isApproved);
      }

      if (selectedCanteen) {
        filtered = filtered.filter(p => {
          const stall = stalls.find(s => s.id === p.stallId);
          return stall?.canteenId === selectedCanteen;
        });
      }

      setPhotos(filtered.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ));
    } catch {
      toast.error('加载照片失败');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (photoId: string) => {
    const res = await api.adminApprovePhoto(photoId);
    if (res.success) {
      toast.success('照片已审核通过');
      fetchAllPhotos();
    } else {
      toast.error('操作失败');
    }
  };

  const handleDelete = async (photoId: string) => {
    if (!confirm('确定要删除这张照片吗？')) return;
    const res = await api.adminDeletePhoto(photoId);
    if (res.success) {
      toast.success('照片已删除');
      setPhotos(prev => prev.filter(p => p.id !== photoId));
    } else {
      toast.error('删除失败');
    }
  };

  const handleEdit = (photo: PhotoWithStall) => {
    setEditPhoto(photo);
    setEditCaption(photo.caption || '');
    setEditPhotoType(photo.photoType || 'general');
    setEditSortOrder(photo.sortOrder || 0);
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!editPhoto) return;
    const res = await api.adminUpdatePhoto(editPhoto.id, {
      caption: editCaption,
      photoType: editPhotoType,
      sortOrder: editSortOrder,
    });
    if (res.success) {
      toast.success('照片信息已更新');
      setPhotos(prev => prev.map(p =>
        p.id === editPhoto.id ? { ...p, ...res.data } : p
      ));
      setShowEditModal(false);
    } else {
      toast.error('更新失败');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="text-6xl mb-4">🔐</div>
        <h3 className="font-semibold text-xl text-foreground mb-2">请先登录</h3>
        <p className="text-muted-foreground text-sm">登录后可访问管理员功能</p>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="text-6xl mb-4">⛔</div>
        <h3 className="font-semibold text-xl text-foreground mb-2">权限不足</h3>
        <p className="text-muted-foreground text-sm">只有管理员才能访问此页面</p>
      </div>
    );
  }

  const pendingCount = photos.filter(p => !p.isApproved).length;

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-bold text-3xl text-foreground" style={{ fontFamily: 'Poppins, sans-serif' }}>
          📸 照片管理
        </h1>
        <p className="text-muted-foreground mt-1">管理系统所有档口的照片</p>
      </div>

      <div className="bg-card rounded-2xl border border-border p-6 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex gap-2">
            {(['pending', 'approved', 'all'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  filter === f
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {f === 'pending' ? '待审核' : f === 'approved' ? '已通过' : '全部'}
                {f === 'pending' && pendingCount > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {pendingCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          <select
            value={selectedCanteen}
            onChange={e => {
              setSelectedCanteen(e.target.value);
              setSelectedStall('');
            }}
            className="px-4 py-2 rounded-lg border border-border bg-background text-foreground"
          >
            <option value="">全部食堂</option>
            {canteens.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <select
            value={selectedStall}
            onChange={e => setSelectedStall(e.target.value)}
            className="px-4 py-2 rounded-lg border border-border bg-background text-foreground"
            disabled={!selectedCanteen}
          >
            <option value="">全部档口</option>
            {stalls
              .filter(s => !selectedCanteen || s.canteenId === selectedCanteen)
              .map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
          </select>

          <div className="ml-auto text-muted-foreground text-sm">
            共 {photos.length} 张照片
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="bg-muted rounded-2xl h-64 animate-pulse" />
          ))}
        </div>
      ) : photos.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="font-semibold text-xl text-foreground mb-2">暂无照片</h3>
          <p className="text-muted-foreground text-sm">
            {filter === 'pending' ? '没有待审核的照片' : '暂无照片数据'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {photos.map(photo => (
            <div key={photo.id} className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
              <div className="relative h-48">
                <img
                  src={photo.url}
                  alt={photo.caption || '照片'}
                  className="w-full h-full object-cover"
                  onError={e => {
                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=图片加载失败';
                  }}
                />
                {!photo.isApproved && (
                  <div className="absolute top-2 left-2 bg-yellow-500 text-white text-xs px-2 py-1 rounded-full">
                    待审核
                  </div>
                )}
                {photo.isApproved && (
                  <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                    已通过
                  </div>
                )}
              </div>

              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-medium text-foreground">{photo.stallName}</span>
                  <span className="text-muted-foreground text-sm">•</span>
                  <span className="text-muted-foreground text-sm">{photo.canteenName}</span>
                </div>

                {photo.caption && (
                  <p className="text-muted-foreground text-sm mb-2">{photo.caption}</p>
                )}

                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground">
                    {PHOTO_TYPES.find(t => t.value === photo.photoType)?.label || photo.photoType}
                  </span>
                  <span className="text-xs text-muted-foreground">排序: {photo.sortOrder}</span>
                </div>

                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-muted-foreground">
                    {formatTimeAgo(photo.createdAt, 'zh-CN')}
                  </span>

                  <div className="flex gap-2">
                    {!photo.isApproved && (
                      <button
                        onClick={() => handleApprove(photo.id)}
                        className="px-3 py-1.5 bg-green-500 text-white text-sm rounded-lg hover:bg-green-600 transition-colors"
                      >
                        通过
                      </button>
                    )}
                    <button
                      onClick={() => handleEdit(photo)}
                      className="px-3 py-1.5 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(photo.id)}
                      className="px-3 py-1.5 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors"
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showEditModal && editPhoto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-2xl border border-border w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-xl text-foreground">编辑照片信息</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mb-4">
              <img
                src={editPhoto.url}
                alt="预览"
                className="w-full h-40 object-cover rounded-xl"
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">照片标题</label>
                <input
                  type="text"
                  value={editCaption}
                  onChange={e => setEditCaption(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-primary"
                  placeholder="输入照片标题"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">照片类型</label>
                <select
                  value={editPhotoType}
                  onChange={e => setEditPhotoType(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-primary"
                >
                  {PHOTO_TYPES.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1">排序序号</label>
                <input
                  type="number"
                  value={editSortOrder}
                  onChange={e => setEditSortOrder(Number(e.target.value))}
                  className="w-full px-4 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:border-primary"
                  placeholder="输入排序序号"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowEditModal(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSaveEdit}
                className="flex-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
