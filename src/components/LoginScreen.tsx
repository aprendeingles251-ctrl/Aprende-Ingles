import React from 'react';
import { BookOpen, Calendar, CheckSquare, Sparkles, ShieldCheck } from 'lucide-react';

interface LoginScreenProps {
  onLogin: () => void;
  isLoggingIn: boolean;
  loginError: string | null;
}

export default function LoginScreen({ onLogin, isLoggingIn, loginError }: LoginScreenProps) {
  return (
    <div className="min-h-screen bg-[#0A0B0D] text-slate-300 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans transition-all duration-300">
      
      {/* Background radial highlight for elegant ambient vibe */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none z-0"></div>

      <div className="relative sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <div className="flex justify-center mb-5">
          <div className="p-3.5 bg-indigo-600/10 border border-indigo-500/30 rounded-2xl shadow-xl text-indigo-400">
            <BookOpen className="h-9 w-9" />
          </div>
        </div>
        <h2 className="text-center text-3xl font-extrabold tracking-tight text-white font-display">
          Academia<span className="text-indigo-400">.io</span>
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          El organizador académico definitivo para tus cursos, tareas, proyectos y hábitos.
        </p>
      </div>

      <div className="relative mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="bg-[#16191D] py-8 px-6 shadow-2xl border border-slate-800/80 rounded-2xl sm:px-10">
          <div className="space-y-6">
            <div className="space-y-5">
              
              <div className="flex items-start space-x-3.5">
                <div className="mt-1 p-1 bg-rose-500/10 rounded-lg text-rose-400 border border-rose-500/20">
                  <CheckSquare className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-white">Orden Jerárquico de Importancia</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Clasifica tus tareas y exámenes en niveles Críticos, Importantes o de Rutina para optimizar tu tiempo.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="mt-1 p-1 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20">
                  <Calendar className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-white">Separadores por Cursos</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Filtra y visualiza tus exámenes y trabajos prácticos de manera independiente por cada asignatura.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="mt-1 p-1 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-white">Hábitos, Proyectos y Google Calendar</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Sincroniza tus fechas de entrega automáticamente en Google Calendar y mantén tus hábitos en racha.</p>
                </div>
              </div>

            </div>

            <div className="pt-6 border-t border-slate-800/80">
              {loginError && (
                <div className="mb-4 p-3.5 bg-rose-950/30 text-rose-300 text-xs rounded-xl border border-rose-800/40">
                  {loginError}
                </div>
              )}

              <button
                id="google-signin-btn"
                onClick={onLogin}
                disabled={isLoggingIn}
                className="w-full flex items-center justify-center bg-white hover:bg-slate-100 text-[#0A0B0D] rounded-xl px-4 py-3 text-sm font-bold transition-all shadow-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                  <g transform="matrix(1, 0, 0, 1, 0, 0)">
                    <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.48c0,-0.61 -0.06,-1.2 -0.16,-1.77Z" fill="#4285F4" />
                    <path d="M12,20.62c2.43,0 4.47,-0.8 5.96,-2.18l-3.3,-2.58c-0.91,0.61 -2.08,0.98 -3.3,0.98c-2.33,0 -4.3,-1.57 -5,-3.68H2.94v2.66c1.53,3.03 4.67,5.12 8.35,5.12Z" fill="#34A853" />
                    <path d="M7,13.14c-0.18,-0.54 -0.28,-1.11 -0.28,-1.7c0,-0.59 0.1,-1.16 0.28,-1.7V7.08H2.94C2.33,8.27 2,9.6 2,11c0,1.4 0.33,2.73 0.94,3.92l4.06,-3.78Z" fill="#FBBC05" />
                    <path d="M12,6.38c1.32,0 2.5,0.45 3.44,1.35l2.58,-2.58C16.46,3.68 14.43,3 12,3c-3.68,0 -6.82,2.09 -8.35,5.12l4.06,3.14c0.7,-2.11 2.67,-3.68 5,-3.68Z" fill="#EA4335" />
                  </g>
                </svg>
                {isLoggingIn ? 'Autenticando...' : 'Acceder con Google'}
              </button>
              
              <div className="flex items-center justify-center gap-1.5 mt-4 text-[10px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                <span>Usa tu correo Google para habilitar la API de Calendario.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
