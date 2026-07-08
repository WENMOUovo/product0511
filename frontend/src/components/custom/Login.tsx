import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';
import { API_BASE_URL } from '../../config/constants';

const Login = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated === true) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('请填写邮箱和密码');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.success && data.data?.token) {
        login(data.data.token, data.data.user);
        toast.success('登录成功', { description: `欢迎回来！` });
        navigate('/', { replace: true });
      } else {
        const msg = data.error?.message ?? data.message ?? '邮箱或密码错误';
        setError(msg);
      }
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary shadow-lg mb-4">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h1 className="font-bold text-3xl text-foreground" style={{ fontFamily: 'Poppins, sans-serif' }}>食堂通</h1>
          <p className="text-muted-foreground text-sm mt-1">校园美食，一触即达</p>
        </div>

        {/* Card */}
        <div className="bg-card rounded-3xl border border-border shadow-lg p-8">
          <h2 className="font-semibold text-xl text-foreground mb-6">登录账号</h2>

          {error && (
            <div className="mb-4 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">邮箱</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="请输入邮箱"
                className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">密码</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="w-full bg-muted border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-xl hover:opacity-90 transition-all duration-200 shadow-md disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? '登录中...' : '登录'}
            </button>
            
            {/* 快速登录按钮 */}
            <button
              type="button"
              onClick={() => {
                setEmail('admin@campus.edu');
                setPassword('Admin123!');
              }}
              disabled={loading}
              className="w-full bg-primary/10 text-primary font-semibold py-3 rounded-xl hover:bg-primary/20 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              👤 快速登录管理员
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            还没有账号？{' '}
            <Link to="/signup" className="text-primary font-medium hover:underline">立即注册</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
