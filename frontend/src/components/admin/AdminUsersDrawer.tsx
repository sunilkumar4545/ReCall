import React, { useState, useEffect } from 'react';
import { X, Users, UserPlus, Shield, Trash2, Clock, Activity, Key, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { authApi, AuthUser, ActivityLog } from '../../services/authApi';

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
  const [activeTab, setActiveTab] = useState<'users' | 'audit'>('users');
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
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
  }, [isOpen, activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      if (activeTab === 'users') {
        const data = await authApi.getAllUsers();
        setUsers(data);
      } else {
        const data = await authApi.getActivityLogs();
        setLogs(data);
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

      setSuccessMsg(`User '${newUsername}' created successfully.`);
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

  if (!isOpen) return null;

  return (
    <div
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 overflow-hidden flex justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Container */}
      <div
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        className="relative z-10 w-full sm:w-[540px] md:w-[600px] bg-ground border-l-2 border-ink h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200 overscroll-contain"
      >
        {/* Header */}
        <div className="p-4 border-b border-ink flex items-center justify-between bg-ground">
          <div className="flex items-center gap-2">
            <span className="tech-pill-black text-[10px] px-2 py-0.5 flex items-center gap-1">
              <Shield className="w-3 h-3 text-ground" />
              <span>RECALL ADMIN</span>
            </span>
            <span className="font-mono text-xs font-bold text-ink uppercase">
              // ACCESS CONTROL
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              className="tech-pill text-[10px] flex items-center gap-1 hover:bg-light"
              title="Refresh data"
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
        <div className="flex items-center border-b border-ink bg-ground font-mono text-xs">
          <button
            onClick={() => {
              setActiveTab('users');
              setError(null);
            }}
            className={`flex-1 py-2.5 px-4 text-center border-r border-ink flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'users' ? 'bg-ink text-ground font-bold' : 'hover:bg-light text-ink'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>/ users ({users.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('audit');
              setError(null);
            }}
            className={`flex-1 py-2.5 px-4 text-center flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'audit' ? 'bg-ink text-ground font-bold' : 'hover:bg-light text-ink'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>/ audit-trail</span>
          </button>
        </div>

        {/* Status Feedback Banners */}
        {error && (
          <div className="m-4 p-3 border border-red-500 bg-red-50 text-red-700 font-mono text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="m-4 p-3 border border-green-500 bg-green-50 text-green-800 font-mono text-xs flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0 text-green-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 font-mono text-xs">
          {activeTab === 'users' ? (
            <div className="space-y-4">
              {/* Add User Toggle Button */}
              <div className="flex items-center justify-between pb-2 border-b border-ink-hairline">
                <span className="text-[11px] font-bold text-ink uppercase">
                  Registered Access Accounts
                </span>
                <button
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="tech-pill-black text-[10px] flex items-center gap-1"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>{showAddForm ? 'Cancel Form' : '+ New User'}</span>
                </button>
              </div>

              {/* Add New User Collapsible Form */}
              {showAddForm && (
                <form
                  onSubmit={handleCreateUser}
                  className="p-4 border-2 border-ink bg-light space-y-3 animate-in fade-in duration-150"
                >
                  <div className="font-bold text-[11px] text-ink uppercase flex items-center gap-1 pb-1 border-b border-ink">
                    <Key className="w-3 h-3" />
                    <span>Create User Credentials</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase mb-1">
                        Username *
                      </label>
                      <input
                        type="text"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        placeholder="john_dev"
                        required
                        className="w-full bg-ground border border-ink p-2 text-xs font-mono text-ink focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase mb-1">
                        Password *
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••••••"
                        required
                        className="w-full bg-ground border border-ink p-2 text-xs font-mono text-ink focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-ground border border-ink p-2 text-xs font-mono text-ink focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase mb-1">
                        System Role
                      </label>
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value as any)}
                        className="w-full bg-ground border border-ink p-2 text-xs font-mono text-ink focus:outline-none"
                      >
                        <option value="ROLE_USER">ROLE_USER (Collaborator)</option>
                        <option value="ROLE_ADMIN">ROLE_ADMIN (Full Access)</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-ink text-ground hover:bg-neutral-800 px-4 py-2 text-xs font-bold font-mono transition-all disabled:opacity-50"
                    >
                      {isSubmitting ? 'Creating User...' : 'Save User & Grant Access'}
                    </button>
                  </div>
                </form>
              )}

              {/* Users List */}
              <div className="space-y-3">
                {users.map((u) => {
                  const isPrimaryAdmin = u.username === 'Recall4224';
                  return (
                    <div
                      key={u.id}
                      className="p-3 bg-ground border border-ink flex items-center justify-between hover:shadow-xs transition-shadow"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-ink">{u.username}</span>
                          <span
                            className={`text-[9px] px-1.5 py-0.2 font-mono font-bold ${
                              u.role === 'ROLE_ADMIN'
                                ? 'bg-ink text-ground'
                                : 'bg-light border border-ink text-ink'
                            }`}
                          >
                            {u.role === 'ROLE_ADMIN' ? 'ADMIN' : 'USER'}
                          </span>
                          {isPrimaryAdmin && (
                            <span className="tech-pill text-[8px] bg-amber-100 border border-amber-300 text-amber-900">
                              PRIMARY
                            </span>
                          )}
                        </div>

                        <div className="text-[10px] text-ink-quiet flex items-center gap-3">
                          <span>Name: {u.name || '—'}</span>
                          <span>Created by: {u.createdBy || 'SYSTEM'}</span>
                        </div>

                        {u.lastLoginAt && (
                          <div className="text-[9px] text-ink-quiet flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            <span>Last login: {new Date(u.lastLoginAt).toLocaleString()}</span>
                          </div>
                        )}
                      </div>

                      <div>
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
            /* Audit Log Tab */
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-ink-hairline">
                <span className="text-[11px] font-bold text-ink uppercase">
                  User Actions Audit Stream (Last 50)
                </span>
                <span className="text-[10px] text-ink-quiet">
                  Immutable Action History
                </span>
              </div>

              {logs.length === 0 ? (
                <div className="text-center py-8 text-ink-quiet">
                  No activity logs recorded yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3 bg-ground border border-ink text-[11px] space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-ink">@{log.username}</span>
                          <span className="tech-pill text-[9px] bg-light">
                            {log.action}
                          </span>
                        </div>
                        <span className="text-[9px] text-ink-quiet">
                          {new Date(log.createdAt).toLocaleTimeString()} ·{' '}
                          {new Date(log.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {log.details && (
                        <div className="text-[10px] text-ink-body font-mono">
                          {log.details}
                        </div>
                      )}

                      {log.ipAddress && (
                        <div className="text-[9px] text-ink-quiet opacity-75">
                          IP: {log.ipAddress}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-ink bg-ground font-mono text-[10px] text-ink-quiet flex items-center justify-between">
          <span>Active Principal: {currentUser?.username || 'Recall4224'}</span>
          <span>Role: {currentUser?.role || 'ROLE_ADMIN'}</span>
        </div>
      </div>
    </div>
  );
};
