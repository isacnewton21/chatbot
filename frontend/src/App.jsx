import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import AdminPanel from './components/AdminPanel';
import AdminLogin from './components/AdminLogin';
import AuthModal from './components/AuthModal';
import { chatApi, conversationApi } from './api';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [theme, setTheme] = useState('light'); // 'light' | 'dark'

  // Responsive Sidebar Initial State: Open on desktop, closed on mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    return typeof window !== 'undefined' ? window.innerWidth >= 768 : true;
  });

  // Path-based URL routing (/ and /admin)
  const [view, setView] = useState(() => {
    return window.location.pathname.startsWith('/admin') ? 'admin' : 'chat';
  });

  const navigateTo = (newView) => {
    setView(newView);
    const newPath = newView === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== newPath) {
      window.history.pushState({}, '', newPath);
    }
  };

  // Listen to browser Back / Forward buttons & window resize
  useEffect(() => {
    const handlePopState = () => {
      if (window.location.pathname.startsWith('/admin')) {
        setView('admin');
      } else {
        setView('chat');
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Load User Session from localStorage on startup
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUserData = localStorage.getItem('userData');
    if (savedToken && savedUserData) {
      try {
        const parsed = JSON.parse(savedUserData);
        setCurrentUser({ ...parsed, token: savedToken });
      } catch (err) {
        console.error('Failed to parse saved user data:', err);
      }
    }
  }, []);

  // Fetch Conversations if user is logged in
  const loadConversations = async () => {
    if (!currentUser || currentUser.role !== 'user') return;
    try {
      const res = await conversationApi.getConversations();
      setConversations(res.data);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  };

  useEffect(() => {
    if (currentUser?.role === 'user') {
      loadConversations();
    } else {
      setConversations([]);
      setCurrentConversationId(null);
    }
  }, [currentUser]);

  // Load Messages when switching conversations
  const handleSelectConversation = async (convId) => {
    setCurrentConversationId(convId);
    setLoading(true);
    try {
      const res = await conversationApi.getMessages(convId);
      setMessages(res.data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(false);
    }
  };

  // Start New Chat
  const handleNewChat = () => {
    setCurrentConversationId(null);
    setMessages([]);
  };

  // Delete Conversation
  const handleDeleteConversation = async (convId) => {
    try {
      await conversationApi.deleteConversation(convId);
      if (currentConversationId === convId) {
        handleNewChat();
      }
      loadConversations();
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  };

  // Send Message (Handles both Guest & Logged-in Users)
  const handleSendMessage = async (text) => {
    const tempUserMsg = { sender: 'user', message: text, created_at: new Date().toISOString() };
    setMessages((prev) => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const res = await chatApi.sendMessage(text, currentConversationId);
      const { conversation_id, bot_response } = res.data;

      const botMsg = { sender: 'bot', message: bot_response, created_at: new Date().toISOString() };
      setMessages((prev) => [...prev, botMsg]);

      if (currentUser?.role === 'user') {
        if (!currentConversationId && conversation_id) {
          setCurrentConversationId(conversation_id);
        }
        loadConversations();
      }
    } catch (err) {
      const errMsg = {
        sender: 'bot',
        message: 'Unable to connect to Customer Support server. Please check your backend connection.',
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (userData) => {
    setCurrentUser(userData);
    if (userData.role === 'admin') {
      navigateTo('admin');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    setCurrentUser(null);
    setCurrentConversationId(null);
    setMessages([]);
    navigateTo('chat');
  };

  return (
    <div className={`flex flex-col h-[100dvh] h-screen w-screen overflow-hidden font-sans antialiased transition-colors ${
      theme === 'dark' ? 'bg-[#18181B] text-zinc-100' : 'bg-[#FAFAFA] text-slate-900'
    }`}>
      {/* Header */}
      <Header
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        currentView={view}
        setView={navigateTo}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Body Area */}
      <div className="flex flex-1 overflow-hidden relative">
        {view === 'admin' ? (
          currentUser?.role === 'admin' ? (
            <AdminPanel theme={theme} />
          ) : (
            <AdminLogin
              onAuthSuccess={handleAuthSuccess}
              onBackToChat={() => navigateTo('chat')}
              theme={theme}
            />
          )
        ) : (
          <>
            {isSidebarOpen && (
              <Sidebar
                conversations={conversations}
                currentConversationId={currentConversationId}
                onSelectConversation={handleSelectConversation}
                onNewChat={handleNewChat}
                onDeleteConversation={handleDeleteConversation}
                currentUser={currentUser}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                onOpenAdmin={() => navigateTo('admin')}
                theme={theme}
                onCloseMobile={() => setIsSidebarOpen(false)}
              />
            )}
            <ChatWindow
              messages={messages}
              onSendMessage={handleSendMessage}
              loading={loading}
              currentUser={currentUser}
              onOpenAuth={() => setIsAuthModalOpen(true)}
              theme={theme}
            />
          </>
        )}
      </div>

      {/* Public User Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        theme={theme}
      />
    </div>
  );
}