import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Smartphone, Car, BarChart3,
  Lightbulb, Users, LogOut, Calculator, User, Building2,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Sidebar() {
  const { mode, toggleMode } = useAppContext();
  const { user, logout }     = useAuth();

  const navItems = [
    { name: 'Dashboard',         path: '/dashboard',         icon: LayoutDashboard },
    { name: 'Carbon Calculator', path: '/carbon-calculator', icon: Calculator },
    { name: 'Device Data',       path: '/device',            icon: Smartphone },
    { name: 'Vehicle Logs',      path: '/vehicle',           icon: Car },
    { name: 'Analytics',         path: '/analytics',         icon: BarChart3 },
    { name: 'Recommendations',   path: '/recommendations',   icon: Lightbulb },
  ];

  if (mode === 'organisation') {
    navItems.push({ name: 'Organisation', path: '/organisation', icon: Users });
  }

  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-20">

      {/* Brand — EC🌍 */}
      <div className="flex items-center justify-center h-20 border-b border-slate-800">
        <div className="flex items-center space-x-1">
          <span className="text-2xl font-extrabold tracking-tight">
            <span className="text-emerald-400">E</span>
            <span className="text-emerald-300">C</span>
            <span className="text-xl">🌍</span>
          </span>
          <span className="text-xs font-semibold text-slate-400 ml-1 mt-1 tracking-widest uppercase">AI</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400 font-semibold'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`
              }
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer: mode toggle + user */}
      <div className="p-4 border-t border-slate-800 space-y-4">
        <div className="bg-slate-800/50 p-1 rounded-xl flex items-center relative">
          <div className={`absolute inset-y-1 w-[calc(50%-4px)] rounded-lg bg-slate-700 shadow-sm transition-all duration-300 ease-in-out ${
            mode === 'personal' ? 'left-1' : 'left-[calc(50%+2px)]'
          }`} />
          <button
            onClick={() => mode !== 'personal' && toggleMode()}
            className={`relative flex-1 flex items-center justify-center space-x-2 py-2 text-sm font-medium z-10 transition-colors ${
              mode === 'personal' ? 'text-slate-100' : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            <User size={16} /><span>Personal</span>
          </button>
          <button
            onClick={() => mode !== 'organisation' && toggleMode()}
            className={`relative flex-1 flex items-center justify-center space-x-2 py-2 text-sm font-medium z-10 transition-colors ${
              mode === 'organisation' ? 'text-slate-100' : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            <Building2 size={16} /><span>Org</span>
          </button>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900 p-4 text-sm text-slate-300">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-100">Signed in as</span>
            <button
              onClick={logout}
              className="flex items-center gap-1 rounded-full border border-slate-700 px-3 py-1 text-xs text-emerald-300 hover:bg-slate-800 transition"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
          <p className="mt-2 truncate text-slate-400">{user?.email || 'No email'}</p>
          {user?.accountType && (
            <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
              user.accountType === 'organisation'
                ? 'bg-cyan-500/15 text-cyan-400'
                : 'bg-emerald-500/15 text-emerald-400'
            }`}>
              {user.accountType === 'organisation' ? '🏢 Organisation' : '👤 Personal'}
            </span>
          )}
        </div>
      </div>
    </aside>
  );
}
