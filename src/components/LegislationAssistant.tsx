import React, { useState } from 'react';
import { Bot, Send, Scale, AlertCircle, ExternalLink } from 'lucide-react';

interface MinistryNewsItem {
  title: string;
  date: string;
  url: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  source?: 'ai' | 'local';
  relatedNews?: MinistryNewsItem[];
  relatedKaysis?: Array<{ title: string; url: string }>;
}

const SAMPLE_QUESTIONS = [
  'Damızlık manda yetiştiricileri birliğine üyelik şartları nelerdir?',
  '5996 sayılı Kanun kapsamında birliklerin görev ve yetkileri nelerdir?',
  'Genel kurul toplantı ve karar yeter sayıları nasıldır?',
  'Soy kütüğü ve ön soy kütüğü kayıt zorunluluğu nedir?',
  'Damızlık manda desteklemelerinden yararlanma şartları nelerdir?',
];

const LOCAL_LEGISLATION_KB: Array<{ keywords: string[]; answer: string }> = [
  {
    keywords: ['üye', 'üyelik', 'şart', 'kayıt', 'başvuru'],
    answer:
      'Islah Amaçlı Hayvan Yetiştirici Birliklerinin Kurulması ve Hizmetleri Hakkında Yönetmelik uyarınca; il sınırları içinde işletmesi bulunan, en az belirlenen sayıda damızlık manda yetiştiriciliği yapan gerçek veya tüzel kişiler, birlik ana sözleşmesini kabul ederek yönetim kurulu kararıyla birliğe üye olabilirler. Üyeler, soy kütüğü ve verim kayıtlarını düzenli tutmakla yükümlüdür.',
  },
  {
    keywords: ['5996', 'kanun', 'yetki', 'görev', 'sorumluluk'],
    answer:
      '5996 sayılı Veteriner Hizmetleri, Bitki Sağlığı, Gıda ve Yem Kanunu ile birliklere; hayvan ıslahı programlarını yürütmek, soy kütüğü ve ön soy kütüğü tutmak, suni tohumlama ve embriyo transferi hizmetlerini organize etmek, verim kontrolleri yapmak ve Tarım ve Orman Bakanlığı tarafından devredilen kayıt/küpeleme görevlerini yerine getirmek yetki ve görevleri verilmiştir.',
  },
  {
    keywords: ['genel kurul', 'toplantı', 'seçim', 'yönetim', 'denetim', 'ana sözleşme'],
    answer:
      'Birlik Ana Sözleşmesi ve ilgili Yönetmelik gereğince Olağan Genel Kurul en az 2 yılda bir (veya ana sözleşmede belirtilen sürede) toplanır. İlk toplantıda üyelerin salt çoğunluğu aranır; çoğunluk sağlanamazsa ikinci toplantıda çoğunluk şartı aranmaksızın katılanlarla karar alınır. Yönetim ve Denetim Kurulları genel kurulca seçilir.',
  },
  {
    keywords: ['soy kütüğü', 'ön soy', 'küpe', 'ıslah', 'verim'],
    answer:
      'Soy kütüğü ve ön soy kütüğü; damızlık mandaların pedigri (soy), doğum, süt/döl verimi ve sağlık kayıtlarının Bakanlık ve Merkez Birliği (TDMYMB) standartlarına göre tutulmasıdır. Kayıtlı hayvanların kulak küpesi ile kimliklendirilmesi ve TÜRKVET / E-Islah sistemlerine işlenmesi yasal zorunluluktur.',
  },
  {
    keywords: ['destek', 'destekleme', 'tebliğ', 'hibe', 'ödeme', 'başvuru'],
    answer:
      'Hayvancılık Desteklemeleri Uygulama Tebliği kapsamında damızlık manda ve malak desteklemelerinden yararlanabilmek için; hayvanların TÜRKVET ve Soy Kütüğü/Ön Soy Kütüğü sistemlerine kayıtlı olması, aşılama ve küpeleme şartlarının tamamlanması ve il/ilçe tarım müdürlükleri veya üye olunan il birliği üzerinden süresi içinde başvuru yapılması gerekir.',
  },
];

function getLocalFallbackAnswer(
  question: string,
  relatedNews: MinistryNewsItem[] = [],
  relatedKaysis: Array<{ title: string; url: string }> = []
): string {
  const q = question.toLocaleLowerCase('tr-TR');
  let bestMatch = LOCAL_LEGISLATION_KB[0];
  let bestScore = -1;

  for (const item of LOCAL_LEGISLATION_KB) {
    const score = item.keywords.reduce((acc, kw) => (q.includes(kw) ? acc + 1 : acc), 0);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = item;
    }
  }

  let baseAnswer =
    bestScore <= 0
      ? 'Sorunuzla ilgili temel mevzuat çerçevesi: Damızlık Manda Yetiştiricileri Birlikleri; 5996 sayılı Kanun, Islah Amaçlı Hayvan Yetiştirici Birliklerinin Kurulması ve Hizmetleri Hakkında Yönetmelik, Birlik Ana Sözleşmesi ve yıllık Hayvancılık Desteklemeleri Uygulama Tebliği hükümlerine tabidir.'
      : bestMatch.answer;

  if (
    /(ne zaman|tarih|yayınland|yayımland|yayınlanma|yayımlanma|en son|güncel|periyot|periyod|sıklık|kaç yılda|her yıl)/i.test(
      q
    ) &&
    /tebliğ|destek/i.test(q)
  ) {
    baseAnswer =
      'Hayvancılık Desteklemeleri Uygulama Tebliği (2024–2026 dönemi), 26 Temmuz 2024 tarihli ve 32613 sayılı Resmî Gazete’de yayımlanan 2024/25 sayılı Tebliğ ile düzenlenmiştir (yıllık güncellemeler ve birim tutarlar Resmî Gazete’de yayımlanan ek kararlarla belirlenir).\n\n' +
      'Resmî kaynaklardan güncel tebliğ metnine doğrudan ulaşmak için:\n' +
      '• Resmî Gazete: https://www.resmigazete.gov.tr/\n' +
      '• KAYSİS Bakanlık Mevzuatı: https://kms.kaysis.gov.tr/Home/Kurum/24308110\n' +
      '• Tarım ve Orman Bakanlığı Haber Arşivi: https://www.tarimorman.gov.tr/HaberArsivi\n\n' +
      baseAnswer;
  }

  if (relatedNews.length > 0) {
    baseAnswer +=
      '\n\nBakanlık Haber Arşivinde (Son 1 Yıl) Bulunan İlgili Duyurular:\n' +
      relatedNews.map((n) => `• ${n.date ? `[${n.date}] ` : ''}${n.title}`).join('\n');
  }

  if (relatedKaysis.length > 0) {
    baseAnswer +=
      '\n\nKAYSİS Mevzuat Sisteminde Bulunan İlgili Belgeler:\n' +
      relatedKaysis.map((k) => `• ${k.title}`).join('\n');
  }

  return baseAnswer;
}

let cachedMinistryNews: MinistryNewsItem[] | null = null;
let cachedKaysis: Array<{ title: string; url: string }> | null = null;

async function searchKaysisLegislation(
  question: string
): Promise<Array<{ title: string; url: string }>> {
  try {
    if (!cachedKaysis) {
      const res = await fetch(`./kaysis-mevzuat.json?_t=${Math.floor(Date.now() / 300000)}`);
      if (res.ok) {
        const data = await res.json();
        cachedKaysis = Array.isArray(data?.items) ? data.items : [];
      } else {
        cachedKaysis = [];
      }
    }
    const words = question
      .toLocaleLowerCase('tr-TR')
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    if (words.length === 0 || cachedKaysis.length === 0) return [];

    return cachedKaysis
      .map((item) => {
        const t = item.title.toLocaleLowerCase('tr-TR');
        const score = words.reduce((acc, w) => (t.includes(w) ? acc + 1 : acc), 0);
        return { item, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.item);
  } catch {
    return [];
  }
}

async function searchMinistryArchive(question: string): Promise<MinistryNewsItem[]> {
  try {
    if (!cachedMinistryNews) {
      const res = await fetch(`./tarim-haber-arsivi.json?_t=${Math.floor(Date.now() / 300000)}`);
      if (res.ok) {
        const data = await res.json();
        cachedMinistryNews = Array.isArray(data?.items) ? data.items : [];
      } else {
        cachedMinistryNews = [];
      }
    }
    const words = question
      .toLocaleLowerCase('tr-TR')
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    if (words.length === 0 || cachedMinistryNews.length === 0) return [];

    return cachedMinistryNews
      .map((item) => {
        const t = item.title.toLocaleLowerCase('tr-TR');
        const score = words.reduce((acc, w) => (t.includes(w) ? acc + 1 : acc), 0);
        return { item, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.item);
  } catch {
    return [];
  }
}

async function askKeylessAi(question: string): Promise<{
  text: string;
  source: 'ai' | 'local';
  relatedNews: MinistryNewsItem[];
  relatedKaysis: Array<{ title: string; url: string }>;
}> {
  const [relatedNews, relatedKaysis] = await Promise.all([
    searchMinistryArchive(question),
    searchKaysisLegislation(question),
  ]);
  const archiveContext =
    relatedNews.length > 0
      ? `\n\nSon 1 yıllık T.C. Tarım ve Orman Bakanlığı Haber Arşivi eşleşmeleri:\n${relatedNews
          .map((n) => `- ${n.date ? `[${n.date}] ` : ''}${n.title} (${n.url})`)
          .join('\n')}`
      : '';
  const kaysisContext =
    relatedKaysis.length > 0
      ? `\n\nKAYSİS Bakanlık Mevzuatı eşleşmeleri:\n${relatedKaysis
          .map((k) => `- ${k.title} (${k.url})`)
          .join('\n')}`
      : '';

  const systemPrompt =
    'Sen Türkiye Damızlık Manda Yetiştiricileri Merkez Birliği (TDMYMB) ve il birlikleri yasal mevzuatı konusunda uzman bir yapay zeka asistanısın. ' +
    'Sadece 5996 sayılı Kanun, Islah Amaçlı Hayvan Yetiştirici Birlikleri Yönetmeliği, Birlik Ana Sözleşmesi ve Hayvancılık Desteklemeleri Tebliği çerçevesinde Türkçe, net, kısa ve doğru bilgi ver. ' +
    'Eğer Tarım ve Orman Bakanlığı Haber Arşivi eşleşmeleri verilmişse bunları da dikkate al. Emin olmadığın kesin tarih/tutar uydurma.';

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `${question}${archiveContext}${kaysisContext}` },
        ],
        model: 'openai',
        seed: 42,
      }),
    });
    clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = (await res.text()).trim();
    if (!text || text.length < 15) throw new Error('Empty AI response');
    return { text, source: 'ai', relatedNews, relatedKaysis };
  } catch {
    clearTimeout(timeoutId);
    try {
      const getPrompt = encodeURIComponent(
        `${systemPrompt}\n\nSoru: ${question}${archiveContext}${kaysisContext}`
      );
      const getRes = await fetch(`https://text.pollinations.ai/${getPrompt}`);
      if (getRes.ok) {
        const getText = (await getRes.text()).trim();
        if (getText && getText.length >= 15) {
          return { text: getText, source: 'ai', relatedNews, relatedKaysis };
        }
      }
    } catch {
      // fall through to archive-aware local fallback
    }
    return {
      text: getLocalFallbackAnswer(question, relatedNews, relatedKaysis),
      source: 'local',
      relatedNews,
      relatedKaysis,
    };
  }
}

export function LegislationAssistant({ lang }: { lang: string }) {
  const isEn = lang === 'en';
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: isEn
        ? 'Hello! I am the TDMYMB Legislation AI Assistant. You can ask me anything about Turkish Water Buffalo Breeders’ Associations regulations, membership, 5996 Law, or subsidies.'
        : 'Merhaba! Ben TDMYMB Mevzuat Yapay Zeka Asistanıyım. Damızlık manda yetiştiricileri birlikleri yasal mevzuatı, üyelik şartları, 5996 sayılı Kanun, ana sözleşme ve desteklemeler hakkında soru sorabilirsiniz.',
      source: 'local',
    },
  ]);

  const handleSend = async (customQuestion?: string) => {
    const q = (customQuestion ?? input).trim();
    if (!q || loading) return;
    if (!customQuestion) setInput('');

    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setLoading(true);
    const reply = await askKeylessAi(q);
    setMessages((prev) => [
      ...prev,
      {
        role: 'assistant',
        text: reply.text,
        source: reply.source,
        relatedNews: reply.relatedNews,
        relatedKaysis: reply.relatedKaysis,
      },
    ]);
    setLoading(false);
  };

  return (
    <section id="mevzuat-ai" className="py-12 sm:py-16 bg-gradient-to-b from-emerald-50/70 to-white border-y border-emerald-100">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {isEn
              ? 'Ask About Breeders’ Association Legislation'
              : 'Birlikler Yasal Mevzuatı Hakkında Sorun'}
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-2 max-w-2xl mx-auto">
            {isEn
              ? '5996 Law, Breeding Association Regulation, Articles of Association, and support communiqués.'
              : '5996 sayılı Kanun, Islah Amaçlı Yetiştirici Birlikleri Yönetmeliği, Ana Sözleşme ve destekleme tebliğleri hakkında anında yanıt alın.'}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 overflow-hidden">
          <div className="bg-emerald-900 text-white px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-700 flex items-center justify-center">
                <Scale size={16} className="text-emerald-200" />
              </div>
              <div>
                <div className="text-sm font-bold">TDMYMB Mevzuat Asistanı</div>
                <div className="text-[11px] text-emerald-200">5996 Sayılı Kanun & Birlik Yönetmeliği</div>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6 space-y-4 max-h-[380px] overflow-y-auto bg-slate-50/60">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                    m.role === 'user'
                      ? 'bg-emerald-700 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                  }`}
                >
                  {m.role === 'assistant' && (
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 mb-1">
                      <Bot size={13} />
                      <span>Mevzuat Asistanı</span>
                    </div>
                  )}
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.relatedNews && m.relatedNews.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-gray-100 space-y-1.5">
                      <div className="text-[11px] font-bold text-emerald-800">
                        T.C. Tarım ve Orman Bakanlığı Haber Arşivi (Son 1 Yıl):
                      </div>
                      {m.relatedNews.map((n, nIdx) => (
                        <a
                          key={nIdx}
                          href={n.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-emerald-700 hover:text-emerald-900 hover:underline"
                        >
                          <ExternalLink size={11} className="shrink-0" />
                          <span>
                            {n.date ? `[${n.date}] ` : ''}
                            {n.title}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                  {m.relatedKaysis && m.relatedKaysis.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-gray-100 space-y-1.5">
                      <div className="text-[11px] font-bold text-emerald-800">
                        T.C. Tarım ve Orman Bakanlığı Mevzuatı (KAYSİS):
                      </div>
                      {m.relatedKaysis.map((k, kIdx) => (
                        <a
                          key={kIdx}
                          href={k.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-emerald-700 hover:text-emerald-900 hover:underline"
                        >
                          <ExternalLink size={11} className="shrink-0" />
                          <span>{k.title}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 rounded-2xl px-4 py-3 text-sm text-gray-500 flex items-center gap-2 shadow-sm">
                  <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  <span>Mevzuat inceleniyor...</span>
                </div>
              </div>
            )}
          </div>

          <div className="px-4 sm:px-6 py-3 bg-white border-t border-gray-100">
            <div className="flex flex-wrap gap-1.5 mb-3">
              {SAMPLE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleSend(q)}
                  disabled={loading}
                  className="text-xs px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isEn
                    ? 'Type your question about buffalo breeders’ association legislation...'
                    : 'Manda birlikleri yasal mevzuatı ile ilgili sorunuzu yazın...'
                }
                className="flex-1 min-h-11 px-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="min-h-11 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
              >
                <Send size={15} />
                <span className="hidden sm:inline">{isEn ? 'Ask' : 'Sor'}</span>
              </button>
            </form>
            <p className="mt-2 text-[11px] text-gray-500 flex items-center gap-1.5">
              <AlertCircle size={12} className="shrink-0 text-emerald-700" />
              <span>
                Bilgilendirme amaçlıdır; resmi işlemler için T.C. Tarım ve Orman Bakanlığı mevzuatı ve birlik ana sözleşmesi esastır.
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
