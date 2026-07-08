import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';
import { API_BASE_URL } from '../../config/constants';
import { getMyReviews, getUserFavorites } from '../../lib/api';
import { User, Review, Stall } from '../../types';
import { User as UserIcon, Edit2, Lock, Heart, Star, Calendar, Save, X } from 'lucide-react';

const Profile = () => {
  const { user, login, logout, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'reviews' | 'favorites'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [profileData, setProfileData] = useState({ name: '', email: '' });
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [reviews, setReviews] = useState<{ review: Review; stallName: string }[]>([]);
  const [favorites, setFavorites] = useState<{ stall: Stall; favoritedAt: string }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({ name: user.name || '', email: user.email || '' });
      loadReviews();
      loadFavorites();
    }
  }, [user]);

  const loadReviews = async () => {
    try {
      const result = await getMyReviews();
      if (result.success && result.data) {
        setReviews(result.data);
      }
    } catch (error) {
      console.error('Failed to load reviews:', error);
    }
  };

  const loadFavorites = async () => {
    try {
      const result = await getUserFavorites();
      if (result.success && result.data) {
        setFavorites(result.data.map(item => ({ stall: item.stall, favoritedAt: item.favoritedAt })));
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
    }
  };

  const handleUpdateProfile = async () => {
    if (!profileData.name && !profileData.email) {
      toast.error('请填写至少一项');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(profileData),
      });

      const result = await res.json();
      if (result.success) {
        login(result.data.token);
        toast.success('资料更新成功');
        setIsEditing(false);
      } else {
        toast.error(result.message || '更新失败');
      }
    } catch (error) {
      toast.error('网络错误');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      toast.error('请填写所有密码字段');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('新密码两次输入不一致');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('密码长度至少6位');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/me/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(passwordData),
      });

      const result = await res.json();
      if (result.success) {
        toast.success('密码修改成功，请重新登录');
        logout();
      } else {
        toast.error(result.message || '修改失败');
      }
    } catch (error) {
      toast.error('网络错误');
    } finally {
      setLoading(false);
      setIsChangingPassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">请先登录</p>
      </div>
    );
  }

  const roleLabels: Record<string, string> = {
    student: '在校学生',
    staff: '教职工',
    owner: '档口经营者',
    admin: '系统管理员',
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-card rounded-3xl border border-border shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-primary/80 p-8 text-center">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center">
              <UserIcon className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">{user.name}</h1>
            <p className="text-white/80">{roleLabels[user.role] || user.role}</p>
          </div>

          <div className="border-b border-border">
            <div className="flex">
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-1 px-6 py-4 font-medium transition-colors ${
                  activeTab === 'profile'
                    ? 'text-primary border-b-2 border-primary bg-primary/5'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                个人资料
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`flex-1 px-6 py-4 font-medium transition-colors ${
                  activeTab === 'reviews'
                    ? 'text-primary border-b-2 border-primary bg-primary/5'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                我的评价 ({reviews.length})
              </button>
              <button
                onClick={() => setActiveTab('favorites')}
                className={`flex-1 px-6 py-4 font-medium transition-colors ${
                  activeTab === 'favorites'
                    ? 'text-primary border-b-2 border-primary bg-primary/5'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                我的收藏 ({favorites.length})
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                {!isEditing && !isChangingPassword && (
                  <>
                    <div className="bg-muted rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-lg">基本信息</h2>
                        <button
                          onClick={() => setIsEditing(true)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                          编辑资料
                        </button>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-muted-foreground mb-1">姓名</label>
                          <p className="text-foreground">{user.name}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-muted-foreground mb-1">邮箱</label>
                          <p className="text-foreground">{user.email}</p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-muted-foreground mb-1">身份</label>
                          <p className="text-foreground">{roleLabels[user.role] || user.role}</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-muted rounded-xl p-6">
                      <div className="flex items-center justify-between">
                        <h2 className="font-semibold text-lg">安全设置</h2>
                        <button
                          onClick={() => setIsChangingPassword(true)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors"
                        >
                          <Lock className="w-4 h-4" />
                          修改密码
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={logout}
                      className="w-full py-3 text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
                    >
                      退出登录
                    </button>
                  </>
                )}

                {isEditing && (
                  <div className="bg-muted rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-semibold text-lg">编辑资料</h2>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setProfileData({ name: user.name || '', email: user.email || '' });
                        }}
                        className="p-2 hover:bg-accent rounded-lg transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1.5">姓名</label>
                        <input
                          type="text"
                          value={profileData.name}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                          placeholder="请输入姓名"
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1.5">邮箱</label>
                        <input
                          type="email"
                          value={profileData.email}
                          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                          placeholder="请输入邮箱"
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                      <div className="flex gap-3 pt-4">
                        <button
                          onClick={() => {
                            setIsEditing(false);
                            setProfileData({ name: user.name || '', email: user.email || '' });
                          }}
                          className="flex-1 py-3 border border-border rounded-xl hover:bg-accent transition-colors"
                        >
                          取消
                        </button>
                        <button
                          onClick={handleUpdateProfile}
                          disabled={loading}
                          className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                        >
                          <Save className="w-4 h-4" />
                          {loading ? '保存中...' : '保存'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {isChangingPassword && (
                  <div className="bg-muted rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-semibold text-lg">修改密码</h2>
                      <button
                        onClick={() => {
                          setIsChangingPassword(false);
                          setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                        }}
                        className="p-2 hover:bg-accent rounded-lg transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1.5">当前密码</label>
                        <input
                          type="password"
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                          placeholder="请输入当前密码"
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1.5">新密码</label>
                        <input
                          type="password"
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                          placeholder="至少6位密码"
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1.5">确认新密码</label>
                        <input
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                          placeholder="再次输入新密码"
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                      <div className="flex gap-3 pt-4">
                        <button
                          onClick={() => {
                            setIsChangingPassword(false);
                            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                          }}
                          className="flex-1 py-3 border border-border rounded-xl hover:bg-accent transition-colors"
                        >
                          取消
                        </button>
                        <button
                          onClick={handleChangePassword}
                          disabled={loading}
                          className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                        >
                          <Lock className="w-4 h-4" />
                          {loading ? '修改中...' : '修改密码'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="space-y-4">
                {reviews.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Star className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>暂无评价</p>
                  </div>
                ) : (
                  reviews.map((item) => (
                    <div key={item.review.id} className="bg-muted rounded-xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium">{item.stallName}</h3>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${i < item.review.rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`}
                            />
                          ))}
                        </div>
                      </div>
                      {item.review.content && <p className="text-muted-foreground text-sm mb-2">{item.review.content}</p>}
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(item.review.createdAt).toLocaleDateString('zh-CN')}
                        </span>
                        <span>{item.review.likes} 赞</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'favorites' && (
              <div className="grid gap-4">
                {favorites.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Heart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>暂无收藏</p>
                  </div>
                ) : (
                  favorites.map((item) => (
                    <div key={item.stall.id} className="bg-muted rounded-xl p-4 flex items-center gap-4">
                      <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden">
                        {item.stall.coverImage ? (
                          <img src={item.stall.coverImage} alt={item.stall.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-sm text-muted-foreground">{item.stall.name.charAt(0)}</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium">{item.stall.name}</h3>
                        <p className="text-sm text-muted-foreground">{item.stall.cuisine} · {item.stall.priceMin}-{item.stall.priceMax}元</p>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        收藏于 {new Date(item.favoritedAt).toLocaleDateString('zh-CN')}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
