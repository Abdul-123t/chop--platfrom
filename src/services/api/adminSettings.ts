import { apiRequest } from './http';
import { adminPath } from './adminPaths';
import type { AdminIdentity, AdminUser, PlatformSettings, SettingsResult } from '../../admin/model/settings';

export const adminSettingsApi = {
  settings(token: string, signal?: AbortSignal) {
    return apiRequest<SettingsResult>('/api/admin/settings', { token, signal });
  },

  updateSettings(token: string, update: Partial<PlatformSettings>) {
    return apiRequest<SettingsResult>('/api/admin/settings', { method: 'PATCH', token, body: update });
  },

  changePassword(token: string, currentPassword: string, newPassword: string) {
    return apiRequest<{ changed: boolean }>('/api/admin/password', { method: 'POST', token, body: { currentPassword, newPassword } });
  },

  me(token: string, signal?: AbortSignal) {
    return apiRequest<AdminIdentity>('/api/admin/session', { token, signal });
  },

  admins(token: string, signal?: AbortSignal) {
    return apiRequest<{ admins: AdminUser[] }>('/api/admin/admins', { token, signal });
  },

  addAdmin(token: string, email: string, name: string) {
    return apiRequest<{ admin: Pick<AdminUser, 'id' | 'email' | 'name'>; temporaryPassword: string }>('/api/admin/admins', {
      method: 'POST',
      token,
      body: { email, ...(name ? { name } : {}) },
    });
  },

  resetAdmin(token: string, id: string) {
    return apiRequest<{ temporaryPassword: string }>(adminPath('/api/admin/admins', id, '/reset'), { method: 'POST', token });
  },

  removeAdmin(token: string, id: string) {
    return apiRequest<{ deleted: boolean }>(adminPath('/api/admin/admins', id), { method: 'DELETE', token });
  },
};
