import React, { useState } from 'react';
import { Calendar, MapPin, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Article } from '../types';
import { POPULAR_DESTINATIONS } from '../data/seed';
import { formatDateID } from '../lib/format';

export function ArticlesPage() {
  const { articles, openCalculatorWith } = useApp();
  const [selected, setSelected] = useState<Article | null>(null);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Artikel Wisata &amp; Pengumuman
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Panduan destinasi lokal Garut &amp; berita terbaru PT. Banter Sarana Prima.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {articles.map((art) => (
          <article
            key={art.id}
            className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs transition hover:shadow-md"
          >
            <img src={art.image} alt={art.title} className="h-48 w-full object-cover" />
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center gap-2 text-[11px] font-bold">
                <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-red-600">
                  {art.category}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Calendar className="h-3 w-3" /> {formatDateID(art.publishedAt)}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-extrabold text-slate-900">{art.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{art.excerpt}</p>
              <div className="mt-auto flex gap-2 pt-5">
                <button
                  onClick={() => setSelected(art)}
                  className="flex-1 cursor-pointer rounded-full border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Baca Detail
                </button>
                <button
                  onClick={() =>
                    openCalculatorWith({
                      destinationStop: art.destinationPreset ?? POPULAR_DESTINATIONS[0],
                      serviceType: 'Wisata',
                    })
                  }
                  className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full bg-red-500 py-2.5 text-xs font-bold text-white hover:bg-red-600"
                >
                  <MapPin className="h-3.5 w-3.5" /> Pesan Trip
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {selected && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm">
          <div className="animate-fade-up relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <button
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm"
            >
              <X className="h-4 w-4" />
            </button>
            <img src={selected.image} alt={selected.title} className="h-60 w-full object-cover" />
            <div className="p-6 sm:p-8">
              <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600">
                {selected.category}
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-slate-900">{selected.title}</h2>
              <p className="mt-1 text-xs text-slate-400">
                {formatDateID(selected.publishedAt)} · {selected.readTime}
              </p>
              <p className="mt-5 text-sm leading-relaxed text-slate-700">{selected.content}</p>
              <button
                onClick={() => {
                  const preset = selected.destinationPreset ?? POPULAR_DESTINATIONS[0];
                  setSelected(null);
                  openCalculatorWith({ destinationStop: preset, serviceType: 'Wisata' });
                }}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-red-500 py-3.5 text-sm font-bold text-white shadow-md shadow-red-500/25 hover:bg-red-600"
              >
                <MapPin className="h-4 w-4" /> Pesan Trip ke Destinasi Ini
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
