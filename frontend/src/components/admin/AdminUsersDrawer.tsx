import React, { useState, useEffect } from 'react';
import { 
  X, Users, UserPlus, Shield, Trash2, Clock, Activity, Check, 
  AlertCircle, RefreshCw, BarChart3, FileText, FolderTree, Filter, Search, UserCheck
} from 'lucide-react';
import { authApi, AuthUser, ActivityLog, AdminOverviewStats } from '../../services/authApi';

interface AdminUsersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser | null;
}

export const AdminUsersDrawer: React.FC<AdminUsersDrawerProps> = ({
  isOpen,
  onClose,
  currentUser,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'audit'>('overview');
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [selectedUserFilter, setSelectedUserFilter] = useState<string>('');
  const [auditSearchQuery, setAuditSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // New user form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<'ROLE_USER' | 'ROLE_ADMIN'>('ROLE_USER');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, activeTab, selectedUserFilter]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      if (activeTab === 'overview') {
        const overviewData = await authApi.getOverviewStats();
        setStats(overviewData);
      } else if (activeTab === 'users') {
        const usersData = await authApi.getAllUsers();
        setUsers(usersData);
      } else if (activeTab === 'audit') {
        const logsData = await authApi.getActivityLogs(selectedUserFilter || undefined);
        setLogs(logsData);
      }
    } catch (err: any) {
      console.error('Failed to load admin data:', err);
      setError(err?.response?.data?.message || err?.message || 'Failed to fetch admin data.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim() || !newPassword) {
      setError('Username and password are required.');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      await authApi.createUser({
        username: newUsername.trim(),
        password: newPassword,
        name: newName.trim() || newUsername.trim(),
        role: newRole,
      });

      setSuccessMsg(`User '${newUsername.trim()}' created successfully.`);
      setNewUsername('');
      setNewPassword('');
      setNewName('');
      setShowAddForm(false);
      await loadData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error('Failed to create user:', err);
      setError(err?.response?.data?.message || err?.message || 'Failed to create user.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (id: number, username: string) => {
    if (username === 'Recall4224') {
      alert('Cannot delete primary system Administrator (Recall4224).');
      return;
    }
    if (!window.confirm(`Are you sure you want to remove user '${username}'?`)) {
      return;
    }

    try {
      setLoading(true);
      await authApi.deleteUser(id);
      setSuccessMsg(`User '${username}' removed.`);
      await loadData();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error('Failed to delete user:', err);
      setError(err?.response?.data?.message || err?.message || 'Failed to delete user.');
    } finally {
      setLoading(false);
    }
  };

  const jumpToUserAudit = (username: string) => {
    setSelectedUserFilter(username);
    setActiveTab('audit');
  };

  if (!isOpen) return null;

  const filteredLogs = logs.filter((log) => {
    if (!auditSearchQuery.trim()) return true;
    const query = auditSearchQuery.toLowerCase();
    return (
      log.username.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      (log.details && log.details.toLowerCase().includes(query)) ||
      (log.ipAddress && log.ipAddress.includes(query))
    );
  });

  return (
    <div
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 overflow-hidden flex justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Container */}
      <div
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        className="relative z-10 w-full sm:w-[620px] md:w-[760px] lg:w-[860px] bg-ground border-l-2 border-ink h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200 overscroll-contain font-mono"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b-2 border-ink flex items-center justify-between bg-ground">
          <div className="flex items-center gap-2">
            <span className="tech-pill-black text-[10px] px-2 py-0.5 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-ground" />
              <span>ADMIN PANEL</span>
            </span>
            <span className="text-xs sm:text-sm font-bold text-ink uppercase tracking-tight">
              // CONTROL & TELEMETRY CENTER
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              className="tech-pill text-[10px] flex items-center gap-1 hover:bg-light"
              title="Refresh telemetry"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
            <button
              onClick={onClose}
              className="w-7 h-7 border border-ink flex items-center justify-center hover:bg-ink hover:text-ground transition-colors"
              aria-label="Close Admin Panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center border-b border-ink bg-ground text-xs">
          <button
            onClick={() => {
              setActiveTab('overview');
              setError(null);
            }}
            className={`flex-1 py-3 px-3 sm:px-4 text-center border-r border-ink flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'overview' ? 'bg-ink text-ground font-bold' : 'hover:bg-light text-ink'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>/ stats-overview</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('users');
              setError(null);
            }}
            className={`flex-1 py-3 px-3 sm:px-4 text-center border-r border-ink flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'users' ? 'bg-ink text-ground font-bold' : 'hover:bg-light text-ink'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>/ users ({stats ? stats.totalUsers : users.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('audit');
              setError(null);
            }}
            className={`flex-1 py-3 px-3 sm:px-4 text-center flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'audit' ? 'bg-ink text-ground font-bold' : 'hover:bg-light text-ink'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>/ operations-audit</span>
          </button>
        </div>

        {/* Status Feedback Banners */}
        {error && (
          <div className="m-4 p-3 border border-red-500 bg-red-50 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="m-4 p-3 border border-green-500 bg-green-50 text-green-800 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0 text-green-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Drawer Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {loading && !stats && users.length === 0 && logs.length === 0 ? (
            <div className="text-center py-20 text-ink-quiet flex flex-col items-center gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-ink" />
              <span className="text-xs">Fetching telemetry & database records...</span>
            </div>
          ) : activeTab === 'overview' ? (
            /* ================= OVERVIEW & USER STATS TAB ================= */
            <div className="space-y-6">
              {/* Metric Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 border-2 border-ink bg-ground">
                  <div className="flex items-center justify-between text-ink-quiet text-[10px] mb-1">
                    <span>USERS</span>
                    <Users className="w-3 h-3" />
                  </div>
                  <div className="text-2xl font-bold text-ink">
                    {stats ? stats.totalUsers : '—'}
                  </div>
                  <div className="text-[9px] text-ink-quiet mt-1">Platform accounts</div>
                </div>

                <div className="p-3.5 border-2 border-ink bg-ground">
                  <div className="flex items-center justify-between text-ink-quiet text-[10px] mb-1">
                    <span>ARTICLES</span>
                    <FileText className="w-3 h-3" />
                  </div>
                  <div className="text-2xl font-bold text-ink">
                    {stats ? stats.totalEntries : '—'}
                  </div>
                  <div className="text-[9px] text-ink-quiet mt-1">Indexed notes</div>
                </div>

                <div className="p-3.5 border-2 border-ink bg-ground">
                  <div className="flex items-center justify-between text-ink-quiet text-[10px] mb-1">
                    <span>CATEGORIES</span>
                    <FolderTree className="w-3 h-3" />
                  </div>
                  <div className="text-2xl font-bold text-ink">
                    {stats ? stats.totalCategories : '—'}
                  </div>
                  <div className="text-[9px] text-ink-quiet mt-1">Topic indices</div>
                </div>

                <div className="p-3.5 border-2 border-ink bg-ground">
                  <div className="flex items-center justify-between text-ink-quiet text-[10px] mb-1">
                    <span>AUDIT LOGS</span>
                    <Activity className="w-3 h-3" />
                  </div>
                  <div className="text-2xl font-bold text-ink">
                    {stats ? stats.totalActivityLogs : '—'}
                  </div>
                  <div className="text-[9px] text-ink-quiet mt-1">System operations</div>
                </div>
              </div>

              {/* Per-User Contribution Breakdown */}
              <div className="border-2 border-ink bg-ground">
                <div className="p-3 border-b border-ink flex items-center justify-between bg-light">
                  <span className="text-xs font-bold text-ink uppercase flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>PER-USER CONTRIBUTIONS & RESOURCE BREAKDOWN</span>
                  </span>
                  <span className="text-[10px] text-ink-quiet">
                    Ownership Partitioning
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-ink-hairline bg-ground text-[10px] text-ink-quiet uppercase">
                        <th className="p-2.5">User</th>
                        <th className="p-2.5">Role</th>
                        <th className="p-2.5 text-center">Notes Created</th>
                        <th className="p-2.5 text-center">Categories</th>
                        <th className="p-2.5">Last Login</th>
                        <th className="p-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-hairline">
                      {stats?.userContributions?.map((user) => {
                        const isPrimary = user.username === 'Recall4224';
                        return (
                          <tr key={user.userId} className="hover:bg-light transition-colors">
                            <td className="p-2.5">
                              <div className="font-bold text-ink">@{user.username}</div>
                              {user.name && user.name !== user.username && (
                                <div className="text-[10px] text-ink-quiet">{user.name}</div>
                              )}
                            </td>
                            <td className="p-2.5">
                              <span
                                className={`text-[9px] px-1.5 py-0.5 font-bold ${
                                  user.role === 'ROLE_ADMIN'
                                    ? 'bg-ink text-ground'
                                    : 'border border-ink bg-ground text-ink'
                                }`}
                              >
                                {user.role === 'ROLE_ADMIN' ? 'ADMIN' : 'USER'}
                              </span>
                              {isPrimary && (
                                <span className="ml-1 text-[8px] bg-amber-100 border border-amber-300 text-amber-900 px-1 py-0.2">
                                  PRIMARY
                                </span>
                              )}
                            </td>
                            <td className="p-2.5 text-center font-bold text-ink">
                              {user.entriesCount}
                            </td>
                            <td className="p-2.5 text-center font-bold text-ink">
                              {user.categoriesCount}
                            </td>
                            <td className="p-2.5 text-[10px] text-ink-quiet">
                              {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never'}
                            </td>
                            <td className="p-2.5 text-right">
                              <button
                                onClick={() => jumpToUserAudit(user.username)}
                                className="tech-pill text-[9px] hover:bg-ink hover:text-ground py-0.5 px-1.5"
                                title={`Inspect audit operations by @${user.username}`}
                              >
                                View Logs →
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Ownership & Permission Policy Notice */}
              <div className="p-3 border border-ink bg-light text-[11px] space-y-1">
                <div className="font-bold text-ink flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-ink" />
                  <span>RESOURCE ISOLATION & DATA PERMISSION RULES</span>
                </div>
                <p className="text-ink-body leading-relaxed text-[10px]">
                  • Regular users can create notes and categories attributed strictly to their account.<br/>
                  • Users can edit and delete <strong>only</strong> their own created notes and categories.<br/>
                  • The primary admin (Recall4224) holds superuser privileges across all articles, categories, and user accounts.<br/>
                  • All mutations are immutably logged with actor username and client IP address in the Operations Audit Stream.
                </p>
              </div>
            </div>
          ) : activeTab === 'users' ? (
            /* ================= USERS MANAGEMENT TAB ================= */
            <div className="space-y-4">
              {/* Action Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-ink-hairline">
                <div>
                  <span className="text-xs font-bold text-ink uppercase">
                    USER ACCOUNTS & ACCESS CREDENTIALS
                  </span>
                  <p className="text-[10px] text-ink-quiet">
                    Manage active accounts and assign administrative or standard roles
                  </p>
                </div>
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="bg-ink text-ground px-3 py-1.5 text-xs font-semibold hover:bg-neutral-800 transition-colors border border-ink flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{showAddForm ? 'Close Form' : '+ Add New User'}</span>
                </button>
              </div>

              {/* Add User Modal / Inline Form */}
              {showAddForm && (
                <form
                  onSubmit={handleCreateUser}
                  className="p-4 border-2 border-ink bg-light space-y-3 animate-in fade-in duration-150"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-ink-hairline">
                    <span className="text-xs font-bold text-ink uppercase">
                      PROVISION NEW USER ACCOUNT
                    </span>
                    <span className="text-[10px] text-ink-quiet">
                      Passphrases hashed via BCrypt (10 rounds)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-ink mb-1">
                        Username *
                      </label>
                      <input
                        type="text"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        placeholder="e.g. dev_sarah"
                        className="w-full bg-ground border border-ink p-2 text-xs text-ink focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-ink mb-1">
                        Password *
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Secure password"
                        className="w-full bg-ground border border-ink p-2 text-xs text-ink focus:outline-none"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-ink mb-1">
                        Full Name (Optional)
                      </label>
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="e.g. Sarah Connor"
                        className="w-full bg-ground border border-ink p-2 text-xs text-ink focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-semibold text-ink mb-1">
                        Access Role *
                      </label>
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value as any)}
                        className="w-full bg-ground border border-ink p-2 text-xs text-ink focus:outline-none"
                      >
                        <option value="ROLE_USER">ROLE_USER (Own Notes & Categories Only)</option>
                        <option value="ROLE_ADMIN">ROLE_ADMIN (Superuser Access)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-ink-hairline">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="tech-pill text-xs py-1 px-3"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-ink text-ground px-4 py-1.5 text-xs font-semibold hover:bg-neutral-800 disabled:opacity-50"
                    >
                      {isSubmitting ? 'Creating...' : 'Confirm & Create User'}
                    </button>
                  </div>
                </form>
              )}

              {/* Users Cards List */}
              <div className="space-y-3">
                {users.map((u) => {
                  const isPrimaryAdmin = u.username === 'Recall4224';
                  return (
                    <div
                      key={u.id}
                      className="p-3.5 bg-ground border border-ink flex items-center justify-between hover:border-black transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-ink">@{u.username}</span>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 font-bold ${
                              u.role === 'ROLE_ADMIN'
                                ? 'bg-ink text-ground'
                                : 'border border-ink bg-ground text-ink'
                            }`}
                          >
                            {u.role === 'ROLE_ADMIN' ? 'ADMIN' : 'USER'}
                          </span>
                          {isPrimaryAdmin && (
                            <span className="text-[8px] bg-amber-100 border border-amber-300 text-amber-900 px-1 py-0.2">
                              PRIMARY
                            </span>
                          )}
                        </div>

                        <div className="text-[10px] text-ink-quiet flex items-center gap-3">
                          <span>Name: {u.name || '—'}</span>
                          <span>Email: {u.email || '—'}</span>
                          <span>Created by: @{u.createdBy || 'SYSTEM'}</span>
                        </div>

                        {u.lastLoginAt && (
                          <div className="text-[9px] text-ink-quiet flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            <span>Last login: {new Date(u.lastLoginAt).toLocaleString()}</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => jumpToUserAudit(u.username)}
                          className="tech-pill text-[9px] hover:bg-light"
                          title="View user operations"
                        >
                          Audit Logs
                        </button>
                        {!isPrimaryAdmin && (
                          <button
                            onClick={() => handleDeleteUser(u.id, u.username)}
                            className="w-7 h-7 border border-transparent hover:border-red-500 hover:bg-red-50 text-ink-quiet hover:text-red-600 flex items-center justify-center transition-colors"
                            title="Revoke access and delete user"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* ================= AUDIT LOG STREAM TAB ================= */
            <div className="space-y-4">
              {/* Audit Controls & Filtering Bar */}
              <div className="p-3 border border-ink bg-light flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-ink-quiet" />
                  <span className="text-[10px] font-bold uppercase text-ink">User Filter:</span>
                  <select
                    value={selectedUserFilter}
                    onChange={(e) => setSelectedUserFilter(e.target.value)}
                    className="bg-ground border border-ink px-2 py-1 text-xs text-ink focus:outline-none"
                  >
                    <option value="">All Users (System-wide)</option>
                    {stats?.userContributions?.map((u) => (
                      <option key={u.userId} value={u.username}>
                        @{u.username} ({u.role === 'ROLE_ADMIN' ? 'Admin' : 'User'})
                      </option>
                    )) || (
                      users.map((u) => (
                        <option key={u.id} value={u.username}>
                          @{u.username}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="flex items-center border border-ink bg-ground px-2 py-1">
                  <Search className="w-3 h-3 text-ink-quiet mr-1.5" />
                  <input
                    type="text"
                    value={auditSearchQuery}
                    onChange={(e) => setAuditSearchQuery(e.target.value)}
                    placeholder="Search action or details..."
                    className="bg-transparent text-xs text-ink focus:outline-none w-40 sm:w-48"
                  />
                </div>
              </div>

              {filteredLogs.length === 0 ? (
                <div className="text-center py-16 border-2 border-dashed border-ink-hairline text-ink-quiet text-xs">
                  No activity logs matching the selected filters.
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredLogs.map((log) => {
                    const isDelete = log.action.includes('DELETE');
                    const isCreate = log.action.includes('CREATE');
                    const isUpdate = log.action.includes('UPDATE');
                    const isLogin = log.action === 'LOGIN';

                    let badgeClass = 'border border-ink bg-ground text-ink';
                    if (isDelete) badgeClass = 'bg-red-600 text-white font-bold';
                    else if (isCreate) badgeClass = 'bg-ink text-ground font-bold';
                    else if (isUpdate) badgeClass = 'bg-amber-400 text-black font-bold';
                    else if (isLogin) badgeClass = 'bg-emerald-600 text-white font-bold';

                    return (
                      <div
                        key={log.id}
                        className="p-3 bg-ground border border-ink text-xs space-y-1.5 hover:shadow-xs transition-shadow"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-ink">@{log.username}</span>
                            <span className={`text-[9px] px-1.5 py-0.5 ${badgeClass}`}>
                              {log.action}
                            </span>
                          </div>
                          <span className="text-[10px] text-ink-quiet">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                        </div>

                        {log.details && (
                          <div className="text-[11px] text-ink-body font-sans">
                            {log.details}
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[9px] text-ink-quiet opacity-80 pt-1 border-t border-ink-hairline">
                          <span>Log ID: #{log.id}</span>
                          <span>IP Address: {log.ipAddress || '127.0.0.1'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t-2 border-ink bg-ground text-[10px] text-ink-quiet flex flex-wrap items-center justify-between gap-2">
          <span>Active Superuser: @{currentUser?.username || 'Recall4224'}</span>
          <span>Role: {currentUser?.role || 'ROLE_ADMIN'}</span>
          <span>Security Protocol: Spring Security 6 + Stateless JWT</span>
        </div>
      </div>
    </div>
  );
};
