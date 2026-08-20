import { Headphones, Shield, LogOut, LogIn, LayoutDashboard, MessageSquare, PanelLeft, Sun, Moon } from 'lucide-react';

export default function Header({
  currentUser,
  onOpenAuth,
  onLogout,
  currentView,
  setView,
  toggleSidebar,
  isSidebarOpen,
  theme,
  toggleTheme,
}) {
  const isDark = theme === 'dark';

  return (
    <header className={`h-14 px-3 sm:px-5 flex items-center justify-between shrink-0 select-none z-20 transition-colors border-b ${
      isDark ? 'bg-[#18181B] border-[#27272A] text-zinc-100' : 'bg-white border-slate-200/90 text-slate-900'
    }`}>
      {/* Left: Sidebar toggle + App Name */}
      <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
        {toggleSidebar && (
          <button
            onClick={toggleSidebar}
            title={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            aria-label="Toggle sidebar"
            className={`p-1.5 sm:p-2 rounded-lg transition shrink-0 ${
              isDark ? 'text-zinc-400 hover:text-white hover:bg-[#27272A]' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        )}

        <div
          onClick={() => setView('chat')}
          className="flex items-center space-x-2 cursor-pointer group min-w-0"
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Headphones className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-center space-x-1.5 min-w-0">
            <span className="text-xs sm:text-sm font-semibold tracking-tight truncate">
              Customer Support
            </span>
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md border hidden md:inline-block shrink-0 ${
              isDark ? 'bg-zinc-800 text-zinc-400 border-zinc-700' : 'bg-slate-100 text-slate-600 border-slate-200'
            }`}>
              AI Assistant
            </span>
          </div>
        </div>
      </div>

      {/* Right: Theme Toggle, Admin Mode & Auth */}
      <div className="flex items-center space-x-1.5 sm:space-x-2.5 shrink-0">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className={`p-1.5 sm:p-2 rounded-lg transition border ${
            isDark
              ? 'bg-zinc-800 border-zinc-700 text-amber-400 hover:bg-zinc-700'
              : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>

        {currentUser?.role === 'admin' && (
          <button
            onClick={() => setView(currentView === 'admin' ? 'chat' : 'admin')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 border ${
              currentView === 'admin'
                ? isDark ? 'bg-zinc-100 text-zinc-900 border-zinc-100' : 'bg-slate-900 text-white border-slate-900'
                : isDark ? 'bg-zinc-800 text-zinc-300 border-zinc-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'
            }`}
          >
            {currentView === 'admin' ? (
              <>
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Chat View</span>
              </>
            ) : (
              <>
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </>
            )}
          </button>
        )}

        {currentUser ? (
          <div className={`flex items-center space-x-1.5 sm:space-x-2 pl-1.5 sm:pl-2 border-l ${isDark ? 'border-zinc-800' : 'border-slate-200'}`}>
            <div className={`flex items-center space-x-1.5 sm:space-x-2 px-2 sm:px-2.5 py-1 rounded-lg border ${
              isDark ? 'bg-zinc-800/80 border-zinc-700' : 'bg-slate-100 border-slate-200/80'
            }`}>
              <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {currentUser.role === 'admin' ? <Shield className="w-3 h-3" /> : currentUser.user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className={`text-xs font-semibold max-w-[60px] sm:max-w-[120px] truncate hidden xs:inline-block ${isDark ? 'text-zinc-200' : 'text-slate-800'}`}>
                {currentUser.user?.name}
              </span>
            </div>
            <button
              onClick={onLogout}
              title="Sign out"
              className={`p-1.5 rounded-lg transition ${
                isDark ? 'text-zinc-400 hover:text-rose-400 hover:bg-zinc-800' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
              }`}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            <span className={`text-xs font-medium hidden md:inline-block ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
              Guest Mode
            </span>
            <button
              onClick={onOpenAuth}
              className={`text-xs font-semibold px-2.5 sm:px-3.5 py-1.5 rounded-lg transition flex items-center space-x-1.5 ${
                isDark
                  ? 'bg-zinc-100 hover:bg-white text-zinc-900'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Log in</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}