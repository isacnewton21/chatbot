import React from 'react';
import { Plus, MessageSquare, Trash2, LogIn, Shield, X } from 'lucide-react';

export default function Sidebar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  currentUser,
  onOpenAuth,
  onOpenAdmin,
  theme,
  onCloseMobile,
}) {
  const isDark = theme === 'dark';

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <div
        onClick={onCloseMobile}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 md:hidden"
      />

      {/* Sidebar Drawer Container */}
      <aside
        className={`fixed md:relative inset-y-0 left-0 z-40 w-72 md:w-64 border-r flex flex-col h-full shrink-0 select-none transition-all duration-300 shadow-2xl md:shadow-none ${
          isDark ? 'bg-[#18181B] border-[#27272A]' : 'bg-[#F8FAFC] border-slate-200/90'
        }`}
      >
        {/* Top Action Bar */}
        <div className="p-3 flex items-center space-x-2">
          <button
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 768) onCloseMobile();
            }}
            className={`flex-1 flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition ${
              isDark
                ? 'bg-zinc-800/80 hover:bg-zinc-700/80 border-zinc-700 text-zinc-200'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300 shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Plus className={`w-4 h-4 ${isDark ? 'text-zinc-400' : 'text-slate-500'}`} />
              <span>New conversation</span>
            </div>
          </button>

          {/* Close Button on Mobile */}
          <button
            onClick={onCloseMobile}
            title="Close sidebar"
            className={`p-2 rounded-xl border md:hidden transition ${
              isDark ? 'bg-zinc-800 border-zinc-700 text-zinc-400' : 'bg-white border-slate-200 text-slate-500'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto px-2.5 py-1 space-y-0.5 custom-scrollbar">
          <div className={`px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider ${
            isDark ? 'text-zinc-500' : 'text-slate-400'
          }`}>
            History
          </div>

          {currentUser ? (
            conversations.length > 0 ? (
              conversations.map((c) => {
                const isActive = currentConversationId === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      onSelectConversation(c.id);
                      if (window.innerWidth < 768) onCloseMobile();
                    }}
                    className={`group relative flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer text-xs transition ${
                      isActive
                        ? isDark
                          ? 'bg-zinc-800 text-white font-medium border border-zinc-700'
                          : 'bg-white text-slate-900 font-semibold border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
                        : isDark
                        ? 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                        : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 truncate pr-2">
                      <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${
                        isActive ? (isDark ? 'text-white' : 'text-slate-900') : (isDark ? 'text-zinc-500' : 'text-slate-400')
                      }`} />
                      <span className="truncate">{c.title || 'Conversation'}</span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteConversation(c.id);
                      }}
                      title="Delete chat"
                      className={`opacity-0 group-hover:opacity-100 p-1 rounded transition shrink-0 ${
                        isDark ? 'text-zinc-400 hover:text-rose-400' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            ) : (
              <div className={`text-center py-8 px-3 text-xs ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
                No saved conversations
              </div>
            )
          ) : (
            <div className={`p-3.5 mx-1 mt-2 rounded-xl border text-center ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
            }`}>
              <p className={`text-xs font-semibold mb-1 ${isDark ? 'text-zinc-200' : 'text-slate-800'}`}>
                Retain Chat Archives
              </p>
              <p className={`text-[11px] mb-3 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                Sign in to keep your support tickets and answers saved.
              </p>
              <button
                onClick={() => {
                  onOpenAuth();
                  if (window.innerWidth < 768) onCloseMobile();
                }}
                className={`w-full text-xs font-semibold py-1.5 rounded-lg transition flex items-center justify-center space-x-1.5 ${
                  isDark
                    ? 'bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Log in to save</span>
              </button>
            </div>
          )}
        </div>

        {/* User Status or Discreet Admin Link Footer */}
        <div className={`p-3 border-t flex flex-col space-y-2 ${isDark ? 'border-zinc-800' : 'border-slate-200'}`}>
          {currentUser ? (
            <div className={`flex items-center space-x-2.5 px-2.5 py-2 rounded-xl border ${
              isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
            }`}>
              <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {currentUser.user.name[0]?.toUpperCase() || 'U'}
              </div>
              <div className="truncate text-left">
                <p className={`text-xs font-semibold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {currentUser.user.name}
                </p>
                <p className={`text-[10px] truncate ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                  {currentUser.user.email}
                </p>
              </div>
            </div>
          ) : (
            <button
              onClick={() => {
                onOpenAdmin();
                if (window.innerWidth < 768) onCloseMobile();
              }}
              className={`w-full text-[11px] font-medium py-1.5 px-2 rounded-lg transition flex items-center justify-center space-x-1.5 ${
                isDark
                  ? 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
            >
              <Shield className="w-3 h-3" />
              <span>Admin Gateway</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
}