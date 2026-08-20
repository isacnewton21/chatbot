import { useState, useEffect, useCallback } from 'react';
import {
  Users, MessageSquare, BookOpen, HelpCircle, Plus,
  Trash2, Edit, CheckCircle, XCircle, RefreshCw, X, Search
} from 'lucide-react';
import { adminApi } from '../api';

export default function AdminPanel({ theme }) {
  const isDark = theme === 'dark';
  const [analytics, setAnalytics] = useState(null);
  const [knowledgeList, setKnowledgeList] = useState([]);
  const [unanswered, setUnanswered] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('active');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsRes, knowledgeRes, unansweredRes, categoriesRes] = await Promise.all([
        adminApi.getAnalytics(),
        adminApi.getKnowledge(),
        adminApi.getUnanswered(),
        adminApi.getCategories(),
      ]);
      setAnalytics(analyticsRes.data);
      setKnowledgeList(knowledgeRes.data);
      setUnanswered(unansweredRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenAddModal = (presetQuestion = '') => {
    setEditId(null);
    setQuestion(presetQuestion);
    setAnswer('');
    setCategoryId(categories[0]?.id || '');
    setStatus('active');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item) => {
    setEditId(item.id);
    setQuestion(item.question);
    setAnswer(item.answer);
    setCategoryId(item.category_id || '');
    setStatus(item.status);
    setIsModalOpen(true);
  };

  const handleSaveKnowledge = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await adminApi.updateKnowledge(editId, {
          question,
          answer,
          category_id: categoryId ? parseInt(categoryId) : null,
          status,
        });
      } else {
        await adminApi.createKnowledge({
          question,
          answer,
          category_id: categoryId ? parseInt(categoryId) : null,
          status,
        });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert('Error saving knowledge item: ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleDeleteKnowledge = async (id) => {
    if (!window.confirm('Are you sure you want to delete this FAQ entry?')) return;
    try {
      await adminApi.deleteKnowledge(id);
      fetchData();
    } catch (err) {
      alert('Error deleting item: ' + err.message);
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'active' ? 'inactive' : 'active';
    try {
      await adminApi.updateKnowledge(item.id, { status: nextStatus });
      fetchData();
    } catch (err) {
      alert('Error updating status: ' + err.message);
    }
  };

  const filteredKnowledge = knowledgeList.filter(
    (k) =>
      k.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      k.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={`flex-1 overflow-y-auto p-3.5 sm:p-6 md:p-8 space-y-4 sm:space-y-6 custom-scrollbar transition-colors ${
      isDark ? 'bg-[#18181B] text-zinc-100' : 'bg-[#F8FAFC] text-slate-900'
    }`}>
      {/* Header Bar */}
      <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4 ${
        isDark ? 'border-zinc-800' : 'border-slate-200'
      }`}>
        <div>
          <h2 className="text-sm sm:text-base font-bold">Admin Management Hub</h2>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
            Monitor system analytics and manage verified chatbot answers.
          </p>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-2.5 shrink-0">
          <button
            onClick={fetchData}
            title="Refresh data"
            className={`p-2 rounded-lg border transition ${
              isDark
                ? 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-300'
                : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-xs'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => handleOpenAddModal()}
            className={`text-xs font-semibold px-3 sm:px-3.5 py-2 rounded-lg flex items-center space-x-1.5 transition ${
              isDark
                ? 'bg-zinc-100 hover:bg-white text-zinc-900'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add FAQ</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          <div className={`p-3.5 sm:p-4 rounded-xl border transition ${
            isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
          }`}>
            <div className="flex items-center justify-between text-slate-400 mb-1.5 sm:mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Registered Users</span>
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600" />
            </div>
            <p className="text-xl sm:text-2xl font-bold">{analytics.total_users}</p>
          </div>

          <div className={`p-3.5 sm:p-4 rounded-xl border transition ${
            isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
          }`}>
            <div className="flex items-center justify-between text-slate-400 mb-1.5 sm:mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Conversations</span>
              <MessageSquare className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600" />
            </div>
            <p className="text-xl sm:text-2xl font-bold">{analytics.total_conversations}</p>
          </div>

          <div className={`p-3.5 sm:p-4 rounded-xl border transition ${
            isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
          }`}>
            <div className="flex items-center justify-between text-slate-400 mb-1.5 sm:mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Active Rules</span>
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
            </div>
            <p className="text-xl sm:text-2xl font-bold">{analytics.active_knowledge} / {analytics.total_knowledge}</p>
          </div>

          <div className={`p-3.5 sm:p-4 rounded-xl border transition ${
            isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
          }`}>
            <div className="flex items-center justify-between text-slate-400 mb-1.5 sm:mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Unanswered</span>
              <HelpCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
            </div>
            <p className="text-xl sm:text-2xl font-bold">{analytics.unanswered_count}</p>
          </div>
        </div>
      )}

      {/* Knowledge Base Table */}
      <div className={`border rounded-xl overflow-hidden ${
        isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
      }`}>
        {/* Table Search Toolbar */}
        <div className={`p-3.5 sm:p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isDark ? 'border-zinc-800' : 'border-slate-200'
        }`}>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Knowledge Base Entries</h3>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search entries..."
              className={`w-full border rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none ${
                isDark
                  ? 'bg-zinc-800 border-zinc-700 text-white placeholder-zinc-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-slate-500'
              }`}
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs min-w-[550px]">
            <thead className={`text-[10px] font-bold uppercase tracking-wider border-b ${
              isDark ? 'bg-zinc-950 text-zinc-400 border-zinc-800' : 'bg-slate-50 text-slate-500 border-slate-200'
            }`}>
              <tr>
                <th className="px-3.5 sm:px-4 py-3">ID</th>
                <th className="px-3.5 sm:px-4 py-3">Question</th>
                <th className="px-3.5 sm:px-4 py-3">Answer</th>
                <th className="px-3.5 sm:px-4 py-3">Status</th>
                <th className="px-3.5 sm:px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-zinc-800' : 'divide-slate-100'}`}>
              {filteredKnowledge.length > 0 ? (
                filteredKnowledge.map((item) => (
                  <tr key={item.id} className={`transition ${
                    isDark ? 'hover:bg-zinc-800/40' : 'hover:bg-slate-50/80'
                  }`}>
                    <td className="px-3.5 sm:px-4 py-3 font-mono text-slate-400">#{item.id}</td>
                    <td className="px-3.5 sm:px-4 py-3 font-semibold max-w-xs">{item.question}</td>
                    <td className={`px-3.5 sm:px-4 py-3 max-w-sm ${isDark ? 'text-zinc-400' : 'text-slate-600'}`}>{item.answer}</td>
                    <td className="px-3.5 sm:px-4 py-3">
                      <button
                        onClick={() => handleToggleStatus(item)}
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold transition ${
                          item.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {item.status === 'active' ? (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3" />
                            <span>Inactive</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-3.5 sm:px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => handleOpenEditModal(item)}
                        title="Edit entry"
                        className={`p-1 rounded transition ${
                          isDark ? 'text-zinc-400 hover:text-white' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteKnowledge(item.id)}
                        title="Delete entry"
                        className={`p-1 rounded transition ${
                          isDark ? 'text-zinc-400 hover:text-rose-400' : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-4 py-8 text-center text-slate-400">
                    No entries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Unanswered Inquiries */}
      <div className={`border rounded-xl p-4 sm:p-5 space-y-3 ${
        isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
      }`}>
        <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3 ${
          isDark ? 'border-zinc-800' : 'border-slate-200'
        }`}>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Unanswered Questions</h3>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
              Questions from users that had no match. Click 'Add Answer' to teach the chatbot.
            </p>
          </div>
          <span className={`text-xs font-semibold px-2 py-0.5 rounded border self-start sm:self-auto ${
            isDark ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}>
            {unanswered.length} pending
          </span>
        </div>

        {unanswered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {unanswered.map((u) => (
              <div
                key={u.id}
                className={`border p-3.5 rounded-xl flex items-center justify-between gap-2 ${
                  isDark ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="pr-2 min-w-0">
                  <p className="text-xs font-semibold truncate">"{u.question}"</p>
                  <span className="text-[10px] text-slate-400 block mt-0.5">
                    {new Date(u.created_at).toLocaleDateString()}
                  </span>
                </div>
                <button
                  onClick={() => handleOpenAddModal(u.question)}
                  className={`text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg border transition shrink-0 ${
                    isDark
                      ? 'bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700'
                      : 'bg-white hover:bg-slate-900 hover:text-white border-slate-300 text-slate-800 shadow-xs'
                  }`}
                >
                  Add Answer
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-4">No pending unanswered questions.</p>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className={`border rounded-2xl w-full max-w-md p-5 sm:p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto ${
            isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-slate-200'
          }`}>
            <button
              onClick={() => setIsModalOpen(false)}
              className={`absolute top-4 right-4 p-1 rounded-lg transition ${
                isDark ? 'text-zinc-400 hover:text-white hover:bg-zinc-800' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold mb-4">
              {editId ? 'Edit Knowledge Item' : 'Add New Knowledge Item'}
            </h3>

            <form onSubmit={handleSaveKnowledge} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Question</label>
                <input
                  type="text"
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g. What is your return policy?"
                  className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-800 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-slate-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Answer</label>
                <textarea
                  rows="3"
                  required
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="e.g. We provide 30 days return policy."
                  className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none ${
                    isDark
                      ? 'bg-zinc-950 border-zinc-800 text-white'
                      : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-slate-500'
                  }`}
                ></textarea>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none ${
                      isDark
                        ? 'bg-zinc-950 border-zinc-800 text-white'
                        : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-slate-500'
                    }`}
                  >
                    <option value="">General</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className={`w-full border rounded-lg px-3 py-2 text-xs focus:outline-none ${
                      isDark
                        ? 'bg-zinc-950 border-zinc-800 text-white'
                        : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-slate-500'
                    }`}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className={`w-full font-bold py-2.5 rounded-xl transition text-xs mt-2 ${
                  isDark
                    ? 'bg-zinc-100 hover:bg-white text-zinc-900'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {editId ? 'Save changes' : 'Add Knowledge Item'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}