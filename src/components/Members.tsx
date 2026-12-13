import React, { useState, useMemo, useEffect, memo } from 'react';
import { Search, User, Phone, MapPin, Globe, Mail, X } from 'lucide-react';
import { CSV_DATA, MemberUnion, parseMembersCsv } from '../data';
import { useCms } from '../context/CmsContext';

interface MembersProps {
  t: any;
  externalCityFilter?: string;
}

const SHEET_CSV_URL =
  'https://docs.google.com/spreadsheets/d/14py5dSYYifnDj1NHqrZI2K0N9sjHsYDHlWoabMWG8Bs/export?format=csv';
const MEMBERS_CACHE_KEY = 'tdmymb_members_csv_v2';
const MEMBERS_CACHE_TTL = 60 * 60 * 1000; // 1 hour

export const Members = memo(({ t, externalCityFilter }: MembersProps) => {
  const { cmsMembers, isCmsConnected } = useCms();
  const [searchTerm, setSearchTerm] = useState('');
  const [membersData, setMembersData] = useState<MemberUnion[]>(() => parseMembersCsv(CSV_DATA));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isCmsConnected && cmsMembers && cmsMembers.length > 0) {
      setMembersData(cmsMembers);
      setLoading(false);
    }
  }, [isCmsConnected, cmsMembers]);

  useEffect(() => {
    if (externalCityFilter) {
      setSearchTerm(externalCityFilter);
    }
  }, [externalCityFilter]);

  useEffect(() => {
    let mounted = true;

    const fetchSheetData = async () => {
      try {
        const cachedRaw = sessionStorage.getItem(MEMBERS_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (Date.now() - cached.timestamp < MEMBERS_CACHE_TTL && Array.isArray(cached.data)) {
            if (mounted) {
              setMembersData(cached.data);
              setLoading(false);
            }
            return;
          }
        }
      } catch {
        // ignore storage access issues
      }

      try {
        const response = await fetch(SHEET_CSV_URL);
        if (!response.ok) throw new Error('Network response was not ok');
        const csvText = await response.text();
        const parsed = parseMembersCsv(csvText);
        if (parsed.length > 0 && mounted) {
          setMembersData(parsed);
          try {
            sessionStorage.setItem(
              MEMBERS_CACHE_KEY,
              JSON.stringify({ timestamp: Date.now(), data: parsed })
            );
          } catch {
            // ignore
          }
        }
      } catch (error) {
        console.warn('Using bundled member directory fallback:', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchSheetData();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase('tr-TR');
    if (!query) return membersData;
    return membersData.filter(
      (m) =>
        m.city.toLocaleLowerCase('tr-TR').includes(query) ||
        m.president.toLocaleLowerCase('tr-TR').includes(query) ||
        m.address.toLocaleLowerCase('tr-TR').includes(query)
    );
  }, [membersData, searchTerm]);

  return (
    <section id="members" className="py-16 lg:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">{t.members.title}</h2>
          <p className="text-gray-600 text-sm sm:text-base">{t.members.subtitle}</p>
        </div>

        <div id="members-list" className="max-w-6xl mx-auto">
          <div className="mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 text-gray-400" size={20} />
              <input
                type="search"
                aria-label={t.members.search_placeholder}
                placeholder={t.members.search_placeholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-10 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  aria-label={t.members.clear_filter}
                  className="absolute right-3 top-3 p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-100 px-4 py-3 rounded-xl text-center shrink-0">
              {filtered.length} / {membersData.length} {t.members.total_showing}
            </div>
          </div>

          {loading && membersData.length === 0 ? (
            <div className="text-center py-10 text-gray-500">{t.members.loading}</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-gray-600 font-medium mb-3">{t.members.empty_state}</p>
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                {t.members.clear_filter}
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((m) => (
                <div
                  key={m.city}
                  className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all flex flex-col"
                >
                  <div className="flex justify-between items-center mb-4">
                    <span className="bg-emerald-50 text-emerald-800 font-bold px-3 py-1 rounded-lg text-sm">
                      {m.city}
                    </span>
                    <span className="text-xs bg-gray-100 px-2.5 py-1 rounded-md font-semibold text-gray-600">
                      {m.membersCount} {t.members.member_unit}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                    <User size={16} className="text-emerald-600 shrink-0" /> {m.president}
                  </h3>
                  <span className="text-xs text-emerald-700 font-bold uppercase ml-6 mb-2 block">
                    {t.members.president_title}
                  </span>
                  <div className="mt-auto pt-4 border-t border-gray-100 text-sm text-gray-600 space-y-2.5">
                    {m.contact && m.contact !== '-' && (
                      <div className="flex gap-2 items-center">
                        <Phone size={14} className="text-gray-400 shrink-0" />
                        <a
                          href={`tel:+90${m.contact.replace(/\D/g, '')}`}
                          className="text-xs hover:text-emerald-700 font-medium"
                        >
                          {m.contact}
                        </a>
                      </div>
                    )}
                    {m.email && (
                      <div className="flex gap-2 items-center">
                        <Mail size={14} className="text-gray-400 shrink-0" />
                        <a
                          href={`mailto:${m.email}`}
                          className="text-xs hover:text-emerald-700 truncate"
                        >
                          {m.email}
                        </a>
                      </div>
                    )}
                    {m.address && (
                      <div className="flex gap-2 items-start">
                        <MapPin size={14} className="mt-0.5 text-gray-400 shrink-0" />
                        <span className="text-xs leading-relaxed">{m.address}</span>
                      </div>
                    )}
                    {m.website && (
                      <div className="flex gap-2 items-center">
                        <Globe size={14} className="text-emerald-600 shrink-0" />
                        <a
                          href={m.website.startsWith('http') ? m.website : `https://${m.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-emerald-700 font-semibold hover:underline truncate"
                        >
                          {m.website.replace(/^https?:\/\//, '')}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
});

Members.displayName = 'Members';
