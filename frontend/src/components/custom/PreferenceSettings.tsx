import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import type { UserPreference } from '../../types';
import * as api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

const SPICE_OPTIONS = [
  { value: 'none', label: '不辣', emoji: '🌿' },
  { value: 'mild', label: '微辣', emoji: '🌶️' },
  { value: 'medium', label: '中辣', emoji: '🌶️🌶️' },
  { value: 'hot', label: '大辣', emoji: '🔥' },
  { value: 'extra_hot', label: '变态辣', emoji: '🔥🔥' },
];

const CUISINE_OPTIONS = ['麻辣烫', '面食', '川菜', '粤菜', '快餐', '素食', '盖浇饭', '火锅', '烧烤', '汤面'];

interface Props {
  onSaved?: (prefs: UserPreference) => void;
}

export default function PreferenceSettings({ onSaved }: Props) {
  const { isAuthenticated } = useAuth();
  const [spiceLevel, setSpiceLevel] = useState('none');
  const [avoidFoods, setAvoidFoods] = useState('');
  const [budgetMin, setBudgetMin] = useState('10');
  const [budgetMax, setBudgetMax] = useState('25');
  const [preferredCuisines, setPreferredCuisines] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { setFetching(false); return; }
    api.getUserPreferences().then(r => {
      if (r.success && r.data) {
        setSpiceLevel(r.data.spiceLevel || 'none');
        setAvoidFoods((r.data.avoidFoods || []).join('、'));
        setBudgetMin(r.data.budgetMin || '10');
        setBudgetMax(r.data.budgetMax || '25');
        setPreferredCuisines(r.data.preferredCuisines || []);
      }
    }).finally(() => setFetching(false));
  }, [isAuthenticated]);

  const toggleCuisine = (c: string) => {
    setPreferredCuisines(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
  };

  const handleSave = async () => {
    if (!isAuthenticated) { toast.error('请先登录'); return; }
    setLoading(true);
    try {
      const res = await api.saveUserPreferences({
        spiceLevel,
        avoidFoods: avoidFoods ? avoidFoods.split(/[，,、]+/).map(s => s.trim()).filter(Boolean) : [],
        budgetMin,
        budgetMax,
        preferredCuisines,
      });
      if (res.success) {
        toast.success('偏好已保存！');
        onSaved?.(res.data);
      } else {
        toast.error(res.message || '保存失败');
      }
    } catch {
      toast.error('网络错误');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSpiceLevel('none');
    setAvoidFoods('');
    setBudgetMin('10');
    setBudgetMax('25');
    setPreferredCuisines([]);
    toast.info('已重置偏好');
  };

  if (fetching) {
    return (
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-48" />
          <div className="h-64 bg-muted rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-bold text-3xl text-foreground" style={{ fontFamily: 'Poppins, sans-serif' }}>偏好设置</h1>
        <p className="text-muted-foreground mt-1">设置你的口味、忌口和预算，获得个性化推荐</p>
      </div>

      {!isAuthenticated && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-2xl px-4 py-3 flex items-center gap-3">
          <span className="text-yellow-500 text-xl">⚠️</span>
          <p className="text-sm text-yellow-800">登录后可保存偏好设置，实现个性化推荐</p>
        </div>
      )}

      <div className="bg-card rounded-3xl border border-border p-6 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Spice Level */}
          <div>
            <h3 className="font-semibold text-lg text-foreground mb-4">🌶️ 口味偏好</h3>
            <div>
              <label className="block text-sm font-medium text-foreground mb-3">辣度接受程度</label>
              <div className="flex gap-2 flex-wrap">
                {SPICE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setSpiceLevel(opt.value)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      spiceLevel === opt.value
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'bg-background text-muted-foreground border border-border hover:border-primary'
                    }`}
                  >
                    <span>{opt.emoji}</span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <label className="block text-sm font-medium text-foreground mb-2">忌口设置</label>
              <input
                type="text"
                value={avoidFoods}
                onChange={(e) => setAvoidFoods(e.target.value)}
                placeholder="如：猪肉、香菜、花生..."
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-primary transition-colors"
              />
              <p className="text-xs text-muted-foreground mt-1">多个忌口用逗号分隔</p>
            </div>
          </div>

          {/* Budget */}
          <div>
            <h3 className="font-semibold text-lg text-foreground mb-4">💰 预算设置</h3>
            <div className="grid grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">最低预算（元）</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={budgetMin}
                  onChange={(e) => setBudgetMin(e.target.value)}
                  placeholder="10"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">最高预算（元）</label>
                <input
                  type="number"
                  min="0"
                  max="200"
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(e.target.value)}
                  placeholder="25"
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>

            {/* Budget Preview */}
            <div className="bg-background rounded-xl p-3 mb-5">
              <p className="text-xs text-muted-foreground mb-1">预算范围预览</p>
              <div className="flex items-center gap-2">
                <span className="text-primary font-bold text-lg">¥{budgetMin}</span>
                <div className="flex-1 h-2 bg-muted rounded-full relative">
                  <div
                    className="absolute h-2 bg-primary rounded-full"
                    style={{
                      left: `${Math.min(Number(budgetMin) / 100 * 100, 100)}%`,
                      right: `${Math.max(100 - Number(budgetMax) / 100 * 100, 0)}%`,
                    }}
                  />
                </div>
                <span className="text-primary font-bold text-lg">¥{budgetMax}</span>
              </div>
            </div>

            {/* Preferred Cuisines */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">偏好菜系</label>
              <div className="flex flex-wrap gap-2">
                {CUISINE_OPTIONS.map(c => (
                  <button
                    key={c}
                    onClick={() => toggleCuisine(c)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                      preferredCuisines.includes(c)
                        ? 'bg-accent text-white shadow-sm'
                        : 'bg-background text-muted-foreground border border-border hover:border-accent'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex justify-end gap-3">
          <button
            onClick={handleReset}
            className="px-6 py-2.5 rounded-xl border border-border text-muted-foreground text-sm font-medium hover:border-primary hover:text-primary transition-all"
          >
            重置
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all shadow-sm disabled:opacity-60"
          >
            {loading ? '保存中...' : '保存偏好'}
          </button>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-6 bg-accent/10 border border-accent/30 rounded-2xl p-5">
        <h4 className="font-semibold text-sm text-foreground mb-3">💡 偏好设置小贴士</h4>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>• 设置辣度偏好后，首页会自动过滤不符合的档口</li>
          <li>• 忌口设置会在推荐时优先排除相关菜品</li>
          <li>• 预算范围帮助系统优先展示符合价位的档口</li>
          <li>• 偏好菜系可多选，系统会将其排在前列</li>
        </ul>
      </div>
    </div>
  );
}
