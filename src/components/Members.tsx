import React, { useState, useMemo, useCallback, memo } from 'react';
import { Search, User, Phone, MapPin, Globe, Mail } from 'lucide-react';
import { CSV_DATA } from '../data';

export const Members = memo(({ t }: { t: any }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const [membersData, setMembersData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchSheetData = async () => {
      try {
        const response = await fetch('https://docs.google.com/spreadsheets/d/14py5dSYYifnDj1NHqrZI2K0N9sjHsYDHlWoabMWG8Bs/export?format=csv');
        if (!response.ok) throw new Error('Network response was not ok');
        const csvText = await response.text();
        
        const lines = csvText.split(/\r?\n/);
        const parsed = lines
          .slice(1)
          .map((line) => {
            const row = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
            if (row.length < 5) return null;
            const cleanRow = row.map(col => col.replace(/^"|"$/g, '').trim());
            if (!cleanRow[0]) return null;
            return {
              city: cleanRow[0],
              president: cleanRow[5] || '-',
              membersCount: cleanRow[3] || '0',
              contact: cleanRow[7] || '-',
              email: cleanRow[8],
              address: cleanRow[6],
              website: cleanRow[9],
            };
          })
          .filter((m): m is any => Boolean(m));
          
        setMembersData(parsed);
      } catch (error) {
        console.warn("Failed to fetch sheet data, falling back to local data.", error);
        // Fallback or leave empty? Fallback to CSV_DATA for safety.
        const lines = CSV_DATA.split(/\r?\n/);
        const parsed = lines
          .slice(1)
          .map((line) => {
            const row = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
            if (row.length < 5) return null;
            const cleanRow = row.map(col => col.replace(/^"|"$/g, '').trim());
            if (!cleanRow[0]) return null;
            return {
              city: cleanRow[0],
              president: cleanRow[5] || '-',
              membersCount: cleanRow[3] || '0',
              contact: cleanRow[7] || '-',
              email: cleanRow[8],
              address: cleanRow[6],
              website: cleanRow[9],
            };
          })
          .filter((m): m is any => Boolean(m));
        setMembersData(parsed);
      } finally {
        setLoading(false);
      }
    };
    fetchSheetData();
  }, []);

  const filtered = membersData.filter((m) =>
    m.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCityClick = useCallback((city: string) => {
    setSearchTerm(city);
    document.getElementById('members-list')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  return (
    <section id="members" className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-8">{t.members.title}</h2>

        <div id="members-list" className="max-w-6xl mx-auto">
          <div className="mb-8 relative">
            <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={t.members.search_placeholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 p-3 rounded-xl border border-gray-200 bg-gray-50 focus:ring-2 focus:ring-emerald-500 outline-none"
            />
          </div>
          {loading ? (
            <div className="text-center py-10 text-gray-500">Yükleniyor...</div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((m, i) => (
              <div
                key={i}
                className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex justify-between mb-4">
                  <span className="bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded text-sm">
                    {m.city}
                  </span>
                  <span className="text-xs bg-gray-50 px-2 py-1 rounded font-semibold text-gray-500">
                    {m.membersCount} {t.members.member_unit}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                  <User size={16} className="text-gray-400" /> {m.president}
                </h3>
                <span className="text-xs text-emerald-600 font-bold uppercase ml-6 mb-2 block">
                  {t.members.president_title}
                </span>
                <div className="mt-4 pt-4 border-t border-gray-50 text-sm text-gray-600 space-y-2">
                  {m.contact && m.contact !== '-' && (
                    <div className="flex gap-2">
                      <Phone size={14} className="mt-1 text-gray-400" />{' '}
                      <span className="text-xs">{m.contact}</span>
                    </div>
                  )}
                  {m.email && (
                    <div className="flex gap-2 items-center">
                      <Mail size={14} className="text-gray-400" />{' '}
                      <a href={`mailto:${m.email}`} className="text-xs hover:text-emerald-600 truncate">{m.email}</a>
                    </div>
                  )}
                  {m.address && (
                    <div className="flex gap-2">
                      <MapPin size={14} className="mt-1 text-gray-400 min-w-max" />{' '}
                      <span className="text-xs">{m.address}</span>
                    </div>
                  )}
                  {m.website && (
                    <div className="flex gap-2 items-center">
                      <Globe size={14} className="text-emerald-500" />
                      <a
                        href={
                          m.website.startsWith('http')
                            ? m.website
                            : `http://${m.website}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-emerald-600 hover:underline truncate"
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
