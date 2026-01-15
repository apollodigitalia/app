
import React, { useState } from 'react';
import { supabase } from '../services/supabaseService';
import { Icons } from '../constants/constants';

interface LoginProps {
  onLogin: () => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, theme, setTheme }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [instagram, setInstagram] = useState('');
  const [phone, setPhone] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [otherBusinessType, setOtherBusinessType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || 'Erro ao conectar com Google');
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (isSignUp) {
        if (password.length < 6) throw new Error("A senha deve ter pelo menos 6 caracteres.");
        
        const finalBusinessType = businessType === 'Outros' ? otherBusinessType : businessType;
        
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              company_name: companyName,
              instagram: instagram,
              phone: phone,
              business_type: finalBusinessType,
            }
          }
        });
        
        if (error) throw error;

        if (data.session) {
          setSuccess('Conta criada com sucesso!');
          onLogin();
        } else {
          setSuccess('Cadastro realizado! Verifique seu e-mail para confirmar a conta.');
          // Optionally switch back to login
          setTimeout(() => setIsSignUp(false), 3000);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        
        if (error) throw error;
        
        if (data.session) {
          onLogin();
        }
      }
    } catch (err: any) {
      setError(err.message || 'Ocorreu um erro na autenticação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors duration-500 relative overflow-y-auto text-slate-900 dark:text-slate-100">
      {/* Theme Toggle */}
      <div className="absolute top-8 right-8 z-50">
        <button 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 shadow-xl shadow-slate-200/50 dark:shadow-none transition-all active:scale-95 flex items-center gap-2 group"
        >
          {theme === 'dark' ? <Icons.Sun className="w-5 h-5" /> : <Icons.Moon className="w-5 h-5" />}
        </button>
      </div>

      <div className="w-full max-w-md my-12 space-y-8 bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-[3rem] shadow-2xl border border-slate-100 dark:border-slate-800 animate-in zoom-in-95 duration-500">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-none mb-6">
            <Icons.Logo className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {isSignUp ? 'Criar sua conta' : 'Apollo Hub'}
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
            {isSignUp ? 'Comece sua jornada de escala hoje' : 'Acesse seu dashboard de performance'}
          </p>
        </div>

        {!isSignUp && (
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-[0.98]"
          >
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
              <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
              <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
              <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
            </svg>
            Entrar com Google
          </button>
        )}

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100 dark:border-slate-800"></div></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white dark:bg-slate-900 px-4 text-slate-400 font-bold tracking-widest">Ou e-mail</span></div>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs rounded-xl font-medium animate-in slide-in-from-top-2">
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl font-medium animate-in slide-in-from-top-2">
            {success}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          <div className="space-y-3">
            {isSignUp && (
              <>
                <input 
                  required
                  type="text" 
                  placeholder="Nome completo" 
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all"
                />
                <input 
                  required
                  type="text" 
                  placeholder="Empresa" 
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all"
                />
                <input 
                  required
                  type="text" 
                  placeholder="Instagram (@perfil)" 
                  value={instagram}
                  onChange={e => setInstagram(e.target.value)}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all"
                />
                <div className="relative">
                  <select 
                    required
                    value={businessType}
                    onChange={e => setBusinessType(e.target.value)}
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all appearance-none"
                  >
                    <option value="" disabled>Tipo de negócio</option>
                    <option value="Médico">Saúde / Médico</option>
                    <option value="E-commerce">E-commerce / Varejo</option>
                    <option value="Serviços">Prestação de Serviços</option>
                    <option value="Infoprodutos">Infoprodutos / Educação</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
                {businessType === 'Outros' && (
                  <input 
                    required
                    type="text" 
                    placeholder="Especifique" 
                    value={otherBusinessType}
                    onChange={e => setOtherBusinessType(e.target.value)}
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-indigo-200 rounded-2xl outline-none text-sm dark:text-white transition-all"
                  />
                )}
                <input 
                  required
                  type="tel" 
                  placeholder="WhatsApp" 
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all"
                />
              </>
            )}
            <input 
              required
              type="email" 
              placeholder="E-mail" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all"
            />
            <div className="relative group">
              <input 
                required
                type={showPassword ? "text" : "password"} 
                placeholder="Senha" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm dark:text-white transition-all pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors p-1"
                title={showPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPassword ? <Icons.EyeOff className="w-5 h-5" /> : <Icons.Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 bg-indigo-600 text-white rounded-2xl font-bold text-sm shadow-xl hover:bg-indigo-700 transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (isSignUp ? 'Cadastrar' : 'Entrar')}
          </button>
        </form>

        <div className="text-center pt-2">
          <button
            onClick={() => { setIsSignUp(!isSignUp); setError(null); setShowPassword(false); }}
            className="text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors"
          >
            {isSignUp ? 'Já tem uma conta? Acesse' : 'Novo por aqui? Crie sua conta'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
