import { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';
import { chatApi, conversationApi } from './api';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [view, setView] = useState('chat'); // 'chat' | 'admin'
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768;
    }
    return true;
  });
  const [theme, setTheme] = useState('light'); // 'light' (default) | 'dark'

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Close sidebar on small screen resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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
  const loadConversations = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'user') return;
    try {
      const res = await conversationApi.getConversations();
      setConversations(res.data);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser?.role === 'user') {
      loadConversations();
    } else {
      setConversations([]);
      setCurrentConversationId(null);
    }
  }, [currentUser, loadConversations]);

  // Load Messages when switching conversations
  const handleSelectConversation = async (convId) => {
    setCurrentConversationId(convId);
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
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
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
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
    } catch {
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
      setView('admin');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    setCurrentUser(null);
    setCurrentConversationId(null);
    setMessages([]);
    setView('chat');
  };

  return (
    <div className={`flex flex-col h-dvh w-screen overflow-hidden font-sans antialiased transition-colors ${
      theme === 'dark' ? 'bg-[#212121] text-white' : 'bg-[#FAFAFA] text-slate-900'
    }`}>
      {/* Header */}
      <Header
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
        currentView={view}
        setView={setView}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Body Area */}
      <div className="flex flex-1 overflow-hidden relative">
        {view === 'admin' && currentUser?.role === 'admin' ? (
          <AdminPanel theme={theme} />
        ) : (
          <>
            {/* Mobile Backdrop */}
            {isSidebarOpen && (
              <div
                onClick={() => setIsSidebarOpen(false)}
                className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 md:hidden transition-opacity"
                aria-hidden="true"
              />
            )}

            <Sidebar
              isOpen={isSidebarOpen}
              onClose={() => setIsSidebarOpen(false)}
              conversations={conversations}
              currentConversationId={currentConversationId}
              onSelectConversation={handleSelectConversation}
              onNewChat={handleNewChat}
              onDeleteConversation={handleDeleteConversation}
              currentUser={currentUser}
              onOpenAuth={() => {
                setIsAuthModalOpen(true);
                if (window.innerWidth < 768) setIsSidebarOpen(false);
              }}
              theme={theme}
            />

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

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        theme={theme}
      />
    </div>
  );
}