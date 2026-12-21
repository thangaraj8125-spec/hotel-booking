import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, Settings, Users } from 'lucide-react';
import { OwnerLayout } from './OwnerLayout';
import { useAuth } from '@/src/context/AuthContext';
import {
  assignUserRole,
  DEFAULT_PLATFORM_SETTINGS,
  getPlatformSettings,
  listAllUsersForAdmin,
  PlatformSettings,
  savePlatformSettings,
} from '@/src/services/adminService';
import { UserProfile, UserRole } from '@/src/types';

export const OwnerSettingsPage: React.FC = () => {
  const { firebaseUser, isAdmin } = useAuth();
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_PLATFORM_SETTINGS);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [cfg, userList] = await Promise.all([
        getPlatformSettings(),
        listAllUsersForAdmin(),
      ]);
      setSettings(cfg);
      setUsers(userList);
    } catch {
      toast.error('Failed to load platform settings.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !isAdmin) return;
    setSaving(true);
    try {
      await savePlatformSettings(firebaseUser.uid, settings);
      toast.success('Platform-wide settings saved to Firestore.');
    } catch {
      toast.error('Could not save settings. Admin permissions are required.');
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (target: UserProfile, role: UserRole) => {
    if (!isAdmin || target.uid === firebaseUser?.uid) return;
    setUpdatingUid(target.uid);
    try {
      await assignUserRole(target.uid, role);
      setUsers((prev) => prev.map((u) => (u.uid === target.uid ? { ...u, role } : u)));
      toast.success(`Updated ${target.fullName} to ${role}.`);
    } catch {
      toast.error('Failed to update user role.');
    } finally {
      setUpdatingUid(null);
    }
  };

  if (!isAdmin) {
    return (
      <OwnerLayout
        title="Platform Settings"
        subtitle="Restricted to authorized administrators."
      >
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center max-w-lg mx-auto">
          <ShieldCheck className="w-10 h-10 text-amber-600 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Administrator Access Only</h2>
          <p className="text-sm text-slate-600 mt-2">
            Platform-wide configuration and user role assignments are strictly protected by
            Firestore security rules and available only to verified administrators.
          </p>
        </div>
      </OwnerLayout>
    );
  }

  return (
    <OwnerLayout
      title="Platform Settings"
      subtitle="Manage global configuration and assign verified hotel-owner roles."
    >
      <div className="space-y-8">
        <form
          onSubmit={handleSaveSettings}
          className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 space-y-5 max-w-3xl"
        >
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <Settings className="w-5 h-5 text-[#D99B16]" />
            <h2 className="text-base font-bold text-slate-900 font-sans">Global Configuration</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Platform Name
              </label>
              <input
                type="text"
                value={settings.platformName}
                onChange={(e) => setSettings((s) => ({ ...s, platformName: e.target.value }))}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Free Cancellation Window (hours)
              </label>
              <input
                type="number"
                min={0}
                max={336}
                value={settings.freeCancellationHours}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    freeCancellationHours: Number(e.target.value) || 0,
                  }))
                }
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:border-amber-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Support Email
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings((s) => ({ ...s, supportEmail: e.target.value }))}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Support Phone
              </label>
              <input
                type="text"
                value={settings.supportPhone}
                onChange={(e) => setSettings((s) => ({ ...s, supportPhone: e.target.value }))}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Public Announcement Banner (optional)
            </label>
            <input
              type="text"
              maxLength={240}
              placeholder="e.g. Monsoon escape rates now open across Ooty & Munnar."
              value={settings.announcementBanner}
              onChange={(e) => setSettings((s) => ({ ...s, announcementBanner: e.target.value }))}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-amber-400 focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => setSettings((s) => ({ ...s, maintenanceMode: e.target.checked }))}
              className="w-4 h-4 rounded accent-[#F5B72F]"
            />
            Show maintenance notice banner to visitors
          </label>

          <button
            type="submit"
            disabled={saving || loading}
            className="gold-btn px-7 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Platform Settings'}
          </button>
        </form>

        {/* Admin User Role Management */}
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden max-w-4xl">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#D99B16]" />
            <div>
              <h2 className="text-base font-bold text-slate-900 font-sans">User Role Assignments</h2>
              <p className="text-xs text-slate-500">
                Users cannot self-assign owner permissions. Assign verified hosts below.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Current Role</th>
                  <th className="px-5 py-3 font-semibold text-right">Assign Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500">
                      No user profiles found yet.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => (
                    <tr key={u.uid} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5 font-semibold text-slate-900">{u.fullName}</td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">{u.email}</td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs font-semibold capitalize px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {u.uid === firebaseUser?.uid ? (
                          <span className="text-xs text-slate-400">Current Admin</span>
                        ) : (
                          <select
                            value={u.role}
                            disabled={updatingUid === u.uid}
                            onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                            className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium focus:border-amber-400 focus:outline-none disabled:opacity-50"
                          >
                            <option value="customer">Customer</option>
                            <option value="owner">Hotel Owner</option>
                            <option value="admin">Admin</option>
                          </select>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </OwnerLayout>
  );
};
