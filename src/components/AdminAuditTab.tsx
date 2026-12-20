import React, { useEffect, useMemo, useState } from 'react';
import { History, RefreshCw, Search, ShieldCheck, Download } from 'lucide-react';
import { CmsAuditLogEntry, fetchCmsAuditLogs } from '../services/cmsService';

interface AdminAuditTabProps {
  idToken: string;
}

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  saveNews: { label: 'Haber Kaydetme', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  reviewNews: { label: 'Haber Onay / Red', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  deleteNews: { label: 'Haber Silme', color: 'bg-red-50 text-red-700 border-red-200' },
  saveContent: { label: 'İçerik Güncelleme', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  saveProvinceProfile: { label: 'İl Sayfası Güncelleme', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  saveMembers: { label: 'Üye Listesi Güncelleme', color: 'bg-teal-50 text-teal-700 border-teal-200' },
  saveAdminUsers: { label: 'Yetki Güncelleme', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
};

function formatTimestamp(ts: string): string {
  try {
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return ts;
    return d.toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return ts;
  }
}

export function AdminAuditTab({ idToken }: AdminAuditTabProps) {
  const [logs, setLogs] = useState<CmsAuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    const items = await fetchCmsAuditLogs(idToken);
    setLogs(items);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [idToken]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return logs.filter((entry) => {
      if (actionFilter !== 'all' && entry.action !== actionFilter) return false;
      if (!q) return true;
      return (
        entry.actorEmail.toLocaleLowerCase('tr-TR').includes(q) ||
        entry.target.toLocaleLowerCase('tr-TR').includes(q) ||
        entry.summary.toLocaleLowerCase('tr-TR').includes(q) ||
        entry.action.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [logs, query, actionFilter]);

  const exportCsv = () => {
    const header = ['Tarih_Saat', 'Kullanici', 'Rol', 'Islem', 'Hedef', 'Ozet'];
    const rows = filtered.map((l) => [
      formatTimestamp(l.timestamp),
      l.actorEmail,
      l.actorRole,
      ACTION_LABELS[l.action]?.label || l.action,
      l.target,
      l.summary,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tdmymb-denetim-gunlugu-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <History size={18} />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-gray-900">
                Denetim Günlüğü (Kim, Ne Zaman, Neyi Değiştirdi?)
              </h3>
              <p className="text-xs text-gray-500">
                Tüm haber onayları, il sayfası güncellemeleri, içerik ve yetki değişiklikleri kayıt altındadır.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              disabled={filtered.length === 0}
              className="min-h-10 px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-700 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download size={14} /> CSV İndir
            </button>
            <button
              type="button"
              onClick={load}
              className="min-h-10 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Yenile
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Kullanıcı e-postası, il veya değişiklik özeti ara..."
              className="w-full pl-9 pr-3 py-2 min-h-10 rounded-xl border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="min-h-10 px-3 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm bg-gray-50 font-semibold text-gray-700"
          >
            <option value="all">Tüm İşlemler ({logs.length})</option>
            {Object.entries(ACTION_LABELS).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-gray-500">Denetim kayıtları yükleniyor...</div>
        ) : filtered.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-500 flex flex-col items-center gap-2">
            <ShieldCheck size={28} className="text-emerald-600 opacity-60" />
            <span>Henüz eşleşen denetim kaydı bulunamadı.</span>
          </div>
        ) : (
          <div className="overflow-x-auto border border-gray-100 rounded-xl">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-600 uppercase text-[11px] border-b border-gray-200">
                  <th className="py-2.5 px-3 font-bold">Tarih / Saat</th>
                  <th className="py-2.5 px-3 font-bold">Kullanıcı</th>
                  <th className="py-2.5 px-3 font-bold">İşlem</th>
                  <th className="py-2.5 px-3 font-bold">Hedef Alan</th>
                  <th className="py-2.5 px-3 font-bold">Değişiklik Özeti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((log) => {
                  const badge = ACTION_LABELS[log.action] || {
                    label: log.action,
                    color: 'bg-gray-50 text-gray-700 border-gray-200',
                  };
                  return (
                    <tr key={log.id} className="hover:bg-emerald-50/30">
                      <td className="py-2.5 px-3 whitespace-nowrap text-gray-600 font-mono text-xs">
                        {formatTimestamp(log.timestamp)}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-gray-900">{log.actorEmail}</div>
                        <div className="text-[11px] text-gray-500 uppercase">{log.actorRole}</div>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full border text-[11px] font-bold ${badge.color}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-gray-800">{log.target}</td>
                      <td className="py-2.5 px-3 text-gray-600 max-w-md">{log.summary}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
