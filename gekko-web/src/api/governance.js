import { apiFetch } from './client';
import { API_BASE_URL } from '../utils/siteConfig';

export function getGovernanceOverview() {
  return apiFetch('/admin/governance/overview');
}

export function updateGovernanceChecklistItem(id, payload) {
  return apiFetch(`/admin/governance/checklist/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function listGovernanceMembers(query) {
  return apiFetch('/admin/governance/members', { query });
}

export function createGovernanceMember(payload) {
  return apiFetch('/admin/governance/members', {
    method: 'POST',
    body: payload,
  });
}

export function getGovernanceMembersSyncStatus() {
  return apiFetch('/admin/governance/members/sync-status');
}

export function importGovernanceMembersFromSocios() {
  return apiFetch('/admin/governance/members/import-from-socios', {
    method: 'POST',
  });
}

export function requestGovernanceMemberLeave(memberId, reason) {
  return apiFetch(`/admin/governance/members/${encodeURIComponent(memberId)}/request-leave`, {
    method: 'POST',
    body: { reason },
  });
}

export function requestGovernanceMemberChange(memberId, changes) {
  return apiFetch(`/admin/governance/members/${encodeURIComponent(memberId)}/request-change`, {
    method: 'POST',
    body: changes,
  });
}

export function exportCleanIgjPadron() {
  return apiFetch('/admin/governance/members/export-igj');
}

export function listGovernancePending(status) {
  return apiFetch('/admin/governance/pending', {
    query: status ? { status } : undefined,
  });
}

export function createGovernancePending(payload) {
  return apiFetch('/admin/governance/pending', {
    method: 'POST',
    body: payload,
  });
}

export function cancelGovernancePending(id) {
  return apiFetch(`/admin/governance/pending/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function listGovernanceAuthorities(includeHistory = false) {
  return apiFetch('/admin/governance/authorities', {
    query: includeHistory ? { history: 'true' } : undefined,
  });
}

export function createGovernanceAuthority(payload) {
  return apiFetch('/admin/governance/authorities', {
    method: 'POST',
    body: payload,
  });
}

export function updateGovernanceAuthority(id, payload) {
  return apiFetch(`/admin/governance/authorities/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function listGovernanceBooks() {
  return apiFetch('/admin/governance/books');
}

export function updateGovernanceBook(id, payload) {
  return apiFetch(`/admin/governance/books/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function listGovernanceCategories() {
  return apiFetch('/admin/governance/categories');
}

export function exportGovernanceBackup() {
  return apiFetch('/admin/governance/backup');
}

export function listGovernanceMinutes(query) {
  return apiFetch('/admin/governance/minutes', { query });
}

export function getGovernanceMinute(id) {
  return apiFetch(`/admin/governance/minutes/${encodeURIComponent(id)}`);
}

export function createGovernanceMinuteDraft(payload) {
  return apiFetch('/admin/governance/minutes', {
    method: 'POST',
    body: payload,
  });
}

export function updateGovernanceMinuteDraft(id, payload) {
  return apiFetch(`/admin/governance/minutes/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteGovernanceMinuteDraft(id) {
  return apiFetch(`/admin/governance/minutes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function confirmGovernanceMinute(id) {
  return apiFetch(`/admin/governance/minutes/${encodeURIComponent(id)}/confirm`, {
    method: 'POST',
  });
}

export function transcribeGovernanceMinute(id, payload) {
  return apiFetch(`/admin/governance/minutes/${encodeURIComponent(id)}/transcribe`, {
    method: 'POST',
    body: payload,
  });
}

export function uploadGovernanceMinuteScan(id, payload) {
  return apiFetch(`/admin/governance/minutes/${encodeURIComponent(id)}/scan`, {
    method: 'POST',
    body: payload,
  });
}

export function getMinutePdfUrl(id) {
  return `${API_BASE_URL}/admin/governance/minutes/${encodeURIComponent(id)}/pdf`;
}

export function getMinuteAttendancePdfUrl(id) {
  return `${API_BASE_URL}/admin/governance/minutes/${encodeURIComponent(id)}/attendance-pdf`;
}

export function saveGovernanceCategories(categories) {
  return apiFetch('/admin/governance/categories', {
    method: 'PUT',
    body: { categories },
  });
}

export function getGovernanceSettings() {
  return apiFetch('/admin/governance/settings');
}

export function updateGovernanceSettings(payload) {
  return apiFetch('/admin/governance/settings', {
    method: 'PATCH',
    body: payload,
  });
}

export function getGovernanceQuotaSummary(period) {
  return apiFetch('/admin/governance/quotas', {
    query: period ? { period } : undefined,
  });
}

export function scheduleGovernanceQuotaIncrease(payload) {
  return apiFetch('/admin/governance/quotas/schedule-increase', {
    method: 'POST',
    body: payload,
  });
}

export function closeGovernanceQuotaPeriod(period) {
  return apiFetch(`/admin/governance/quotas/${encodeURIComponent(period)}/close`, {
    method: 'POST',
  });
}

export function markGovernanceQuotaChargePaid(chargeId, payload) {
  const body =
    typeof payload === 'string'
      ? { note: payload }
      : payload && typeof payload === 'object'
        ? payload
        : {};
  return apiFetch(`/admin/governance/quotas/charges/${encodeURIComponent(chargeId)}/pay`, {
    method: 'POST',
    body,
  });
}

export function listGovernanceCashMovements(period) {
  return apiFetch('/admin/governance/cash', {
    query: period ? { period } : undefined,
  });
}

export function createGovernanceCashMovement(payload) {
  return apiFetch('/admin/governance/cash', {
    method: 'POST',
    body: payload,
  });
}

export function approveGovernanceCashMovement(id) {
  return apiFetch(`/admin/governance/cash/${encodeURIComponent(id)}/approve`, {
    method: 'POST',
  });
}

export function attachGovernanceCashInvoice(id, invoiceFileKey) {
  return apiFetch(`/admin/governance/cash/${encodeURIComponent(id)}/invoice`, {
    method: 'PATCH',
    body: { invoiceFileKey },
  });
}

export function deleteGovernanceCashMovement(id) {
  return apiFetch(`/admin/governance/cash/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function listGovernanceStaffAccess() {
  return apiFetch('/admin/governance/access');
}

export function updateGovernanceStaffRole(userId, role) {
  return apiFetch(`/admin/governance/access/${encodeURIComponent(userId)}/role`, {
    method: 'PATCH',
    body: { role },
  });
}

export function revokeGovernanceStaffAccess(userId) {
  return apiFetch(`/admin/governance/access/${encodeURIComponent(userId)}/revoke`, {
    method: 'POST',
  });
}

export function listGovernanceDocuments() {
  return apiFetch('/admin/governance/documents');
}

export function createGovernanceDocument(payload) {
  return apiFetch('/admin/governance/documents', {
    method: 'POST',
    body: payload,
  });
}

export function deleteGovernanceDocument(id) {
  return apiFetch(`/admin/governance/documents/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function listGovernanceAnnouncements() {
  return apiFetch('/admin/governance/announcements');
}

export function createGovernanceAnnouncement(payload) {
  return apiFetch('/admin/governance/announcements', {
    method: 'POST',
    body: payload,
  });
}

export function acknowledgeGovernanceAnnouncement(id) {
  return apiFetch(`/admin/governance/announcements/${encodeURIComponent(id)}/acknowledge`, {
    method: 'POST',
  });
}

export function listGovernanceObligations() {
  return apiFetch('/admin/governance/obligations');
}

export function createGovernanceObligation(payload) {
  return apiFetch('/admin/governance/obligations', {
    method: 'POST',
    body: payload,
  });
}

export function submitGovernanceObligation(id, payload) {
  return apiFetch(`/admin/governance/obligations/${encodeURIComponent(id)}/submit`, {
    method: 'POST',
    body: payload,
  });
}

export function deleteGovernanceObligation(id) {
  return apiFetch(`/admin/governance/obligations/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function listGovernanceSanctions() {
  return apiFetch('/admin/governance/sanctions');
}

export function createGovernanceSanction(payload) {
  return apiFetch('/admin/governance/sanctions', {
    method: 'POST',
    body: payload,
  });
}

export function appealGovernanceSanction(id, payload) {
  return apiFetch(`/admin/governance/sanctions/${encodeURIComponent(id)}/appeal`, {
    method: 'POST',
    body: payload,
  });
}

export function completeGovernanceSanction(id) {
  return apiFetch(`/admin/governance/sanctions/${encodeURIComponent(id)}/complete`, {
    method: 'POST',
  });
}

export function listGovernanceArcaReceipts(period) {
  return apiFetch('/admin/governance/arca-receipts', {
    query: period ? { period } : undefined,
  });
}

export function upsertGovernanceArcaReceipt(payload) {
  return apiFetch('/admin/governance/arca-receipts', {
    method: 'PUT',
    body: payload,
  });
}

export function listGovernanceRes1780Checklist() {
  return apiFetch('/admin/governance/res1780-checklist');
}

export function toggleGovernanceRes1780ChecklistItem(itemKey, payload) {
  return apiFetch(`/admin/governance/res1780-checklist/${encodeURIComponent(itemKey)}`, {
    method: 'PATCH',
    body: payload,
  });
}
