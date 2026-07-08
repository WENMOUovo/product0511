import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import type { User, Stall, Canteen } from '../../types';
import * as api from '../../lib/api';

type Tab = 'users' | 'stalls';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [stalls, setStalls] = useState<Stall[]>([]);
  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUserForm, setShowUserForm] = useState(false);
  const [showStallForm, setShowStallForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingStall, setEditingStall] = useState<Stall | null>(null);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [stallFormData, setStallFormData] = useState<Partial<Stall>>({});

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') {
        const res = await api.adminGetAllUsers();
        if (res.success) setUsers(res.data);
      } else {
        const [stallsRes, canteensRes] = await Promise.all([
          api.adminGetAllStalls(),
          api.adminGetAllCanteens(),
        ]);
        if (stallsRes.success) setStalls(stallsRes.data);
        if (canteensRes.success) setCanteens(canteensRes.data);
      }
    } catch (error) {
      toast.error('获取数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user: User) => {
    setEditingUser(user);
    setFormData(user);
    setShowUserForm(true);
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('确定要删除这个用户吗？')) return;
    try {
      await api.adminDeleteUser(id);
      toast.success('用户已删除');
      fetchData();
    } catch (error) {
      toast.error('删除用户失败');
    }
  };

  const handleSaveUser = async () => {
    if (!editingUser?.id) return;
    try {
      await api.adminUpdateUser(editingUser.id, formData);
      toast.success('用户已更新');
      setShowUserForm(false);
      setEditingUser(null);
      setFormData({});
      fetchData();
    } catch (error) {
      toast.error('更新用户失败');
    }
  };

  const handleEditStall = (stall: Stall) => {
    setEditingStall(stall);
    setStallFormData(stall);
    setShowStallForm(true);
  };

  const handleSaveStall = async () => {
    if (!editingStall?.id) {
      try {
        await api.adminCreateStall(stallFormData);
        toast.success('档口已创建');
      } catch (error) {
        toast.error('创建档口失败');
      }
    } else {
      try {
        await api.adminUpdateStall(editingStall.id, stallFormData);
        toast.success('档口已更新');
      } catch (error) {
        toast.error('更新档口失败');
      }
    }
    setShowStallForm(false);
    setEditingStall(null);
    setStallFormData({});
    fetchData();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部导航 */}
      <nav className="sticky top-0 z-50 bg-card/90 backdrop-blur-md border-b border-border shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="font-bold text-xl text-foreground">食堂通</span>
            </button>
            <button
              onClick={() => navigate('/')}
              className="text-muted-foreground hover:text-foreground text-sm transition-colors"
            >
              ← 返回首页
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">管理后台</h1>
          <p className="text-muted-foreground">管理用户和档口</p>
        </div>

        {/* 标签页 */}
        <div className="flex gap-4 mb-6 border-b border-border pb-4">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-t font-medium transition-colors ${
              activeTab === 'users'
                ? 'text-primary border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            用户管理
          </button>
          <button
            onClick={() => setActiveTab('stalls')}
            className={`px-4 py-2 rounded-t font-medium transition-colors ${
              activeTab === 'stalls'
                ? 'text-primary border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            档口管理
          </button>
        </div>

        {/* 用户标签页 */}
        {activeTab === 'users' && (
          <div>
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">所有用户</h2>
              </div>
              {loading ? (
                <div className="flex justify-center py-8">加载中...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">姓名</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">邮箱</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">角色</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr key={user.id} className="border-b border-border">
                          <td className="py-3 px-4">{user.name}</td>
                          <td className="py-3 px-4">{user.email}</td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              user.role === 'admin'
                                ? 'bg-primary/10 text-primary'
                                : 'bg-muted text-muted-foreground'
                            }`}>
                              {user.role === 'admin' ? '管理员' : user.role === 'owner' ? '经营者' : user.role === 'staff' ? '员工' : '学生'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditUser(user)}
                                className="text-primary hover:underline text-sm"
                              >
                                编辑
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user.id)}
                                className="text-destructive hover:underline text-sm"
                              >
                                删除
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 档口标签页 */}
        {activeTab === 'stalls' && (
          <div>
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">所有档口</h2>
                <button
                  onClick={() => {
                    setEditingStall(null);
                    setStallFormData({});
                    setShowStallForm(true);
                  }}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90"
                >
                  添加档口
                </button>
              </div>
              {loading ? (
                <div className="flex justify-center py-8">加载中...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stalls.map((stall) => (
                    <div key={stall.id} className="border border-border rounded-lg p-4">
                      <h3 className="font-semibold mb-2">{stall.name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{stall.cuisine}</p>
                      <p className="text-sm mb-2">价格: ¥{stall.priceMin} - ¥{stall.priceMax}</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditStall(stall)}
                          className="text-primary hover:underline text-sm"
                        >
                          编辑
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 用户编辑弹窗 */}
        {showUserForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-xl p-6 w-full max-w-md">
              <h3 className="text-xl font-semibold mb-4">编辑用户</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">姓名</label>
                  <input
                    type="text"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full border border-border rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">邮箱</label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full border border-border rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">角色</label>
                  <select
                    value={formData.role || 'student'}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full border border-border rounded-lg px-3 py-2"
                  >
                    <option value="student">学生</option>
                    <option value="staff">员工</option>
                    <option value="owner">经营者</option>
                    <option value="admin">管理员</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setShowUserForm(false);
                      setEditingUser(null);
                    }}
                    className="flex-1 border border-border px-4 py-2 rounded-lg"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSaveUser}
                    className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg"
                  >
                    保存
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 档口编辑弹窗 */}
        {showStallForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl font-semibold mb-4">
                {editingStall ? '编辑档口' : '添加档口'}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">名称</label>
                  <input
                    type="text"
                    value={stallFormData.name || ''}
                    onChange={(e) => setStallFormData({ ...stallFormData, name: e.target.value })}
                    className="w-full border border-border rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">菜系</label>
                  <input
                    type="text"
                    value={stallFormData.cuisine || ''}
                    onChange={(e) => setStallFormData({ ...stallFormData, cuisine: e.target.value })}
                    className="w-full border border-border rounded-lg px-3 py-2"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">最低价格</label>
                    <input
                      type="number"
                      value={stallFormData.priceMin || ''}
                      onChange={(e) => setStallFormData({ ...stallFormData, priceMin: e.target.value })}
                      className="w-full border border-border rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">最高价格</label>
                    <input
                      type="number"
                      value={stallFormData.priceMax || ''}
                      onChange={(e) => setStallFormData({ ...stallFormData, priceMax: e.target.value })}
                      className="w-full border border-border rounded-lg px-3 py-2"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">食堂</label>
                  <select
                    value={stallFormData.canteenId || ''}
                    onChange={(e) => setStallFormData({ ...stallFormData, canteenId: e.target.value })}
                    className="w-full border border-border rounded-lg px-3 py-2"
                  >
                    <option value="">选择食堂</option>
                    {canteens.map((canteen) => (
                      <option key={canteen.id} value={canteen.id}>
                        {canteen.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">描述</label>
                  <textarea
                    value={stallFormData.description || ''}
                    onChange={(e) => setStallFormData({ ...stallFormData, description: e.target.value })}
                    className="w-full border border-border rounded-lg px-3 py-2"
                    rows={3}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setShowStallForm(false);
                      setEditingStall(null);
                    }}
                    className="flex-1 border border-border px-4 py-2 rounded-lg"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleSaveStall}
                    className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg"
                  >
                    保存
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
