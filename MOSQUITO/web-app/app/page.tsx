"use client";

import { useEffect, useState } from "react";

type Story = {
  id: number;
  title: string;
  body: string;
  likes_count: number;
  comments_count: number;
  user?: { name: string };
};

type MosquitoHealthDetails = {
  status: string;
  checked_at: string;
  response_time?: number;
  error?: string;
};

type MosquitoServiceInfo = {
  status: string;
  endpoint?: string;
};

type MosquitoStatus = {
  services?: Record<string, MosquitoServiceInfo>;
  health?: Record<string, MosquitoHealthDetails>;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export default function Home() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mosquitoStatus, setMosquitoStatus] = useState<MosquitoStatus | null>(null);
  const [mosquitoError, setMosquitoError] = useState("");

  useEffect(() => {
    fetch(`${apiUrl}/stories`)
      .then((res) => res.json())
      .then((data) => {
        setStories(Array.isArray(data.data) ? data.data : data);
        setLoading(false);
      })
      .catch(() => {
        setError("Unable to load stories from backend. Start Laravel on http://127.0.0.1:8000 and update NEXT_PUBLIC_API_URL if needed.");
        setLoading(false);
      });

    fetch(`${apiUrl}/mosquito/health`)
      .then((res) => res.json())
      .then((data) => {
        setMosquitoStatus(data);
      })
      .catch(() => {
        setMosquitoError("Unable to load Mosquito health status. The backend may be offline or the health route is unavailable.");
      });
  }, []);

  // Get service names from the services object
  const serviceNames = mosquitoStatus?.services ? Object.keys(mosquitoStatus.services).join(', ') : 'None detected';

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="mb-8 rounded-3xl bg-white p-8 shadow-lg">
          <h1 className="text-4xl font-semibold">MOSQUITO Web</h1>
          <p className="mt-3 text-slate-600">
            This page loads public stories from your Laravel backend API.
          </p>
        </div>

        <div className="space-y-5">
          <div className="rounded-3xl bg-slate-50 p-8 shadow-lg">
            <h2 className="text-2xl font-semibold">Mosquito Backend Status</h2>
            <p className="mt-3 text-slate-600">
              This section calls the public Mosquito health endpoint to show the detected service statuses.
            </p>

            {mosquitoError ? (
              <div className="mt-6 rounded-2xl bg-red-50 p-4 text-red-700">{mosquitoError}</div>
            ) : mosquitoStatus ? (
              <div className="mt-6 space-y-3">
                <div className="rounded-2xl bg-white p-4 shadow-sm">
                  <div className="text-sm text-slate-500">Services</div>
                  <div className="mt-2 text-lg font-semibold">{serviceNames}</div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {mosquitoStatus.health && Object.entries(mosquitoStatus.health).map(([service, details]) => (
                    <div key={service} className="rounded-3xl bg-white p-6 shadow-sm">
                      <div className="text-sm uppercase tracking-[0.2em] text-slate-400">{service}</div>
                      <div className="mt-3 text-xl font-semibold capitalize">{details.status}</div>
                      <p className="mt-2 text-sm text-slate-500">Checked at {details.checked_at}</p>
                      {details.response_time !== undefined && (
                        <p className="mt-1 text-sm text-slate-500">Response {details.response_time}s</p>
                      )}
                      {details.error && (
                        <p className="mt-2 text-sm text-red-600">{details.error}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm text-slate-600">Loading Mosquito status…</div>
            )}
          </div>

          {loading ? (
            <div className="rounded-3xl bg-white p-8 shadow-lg">Loading stories…</div>
          ) : error ? (
            <div className="rounded-3xl bg-red-50 p-8 text-red-700 shadow-lg">{error}</div>
          ) : stories.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 shadow-lg">No stories found yet.</div>
          ) : (
            stories.map((story) => (
              <article key={story.id} className="rounded-3xl bg-white p-8 shadow-lg">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-semibold">{story.title}</h2>
                    <p className="mt-2 text-sm text-slate-500">By {story.user?.name ?? "Unknown"}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-100 px-4 py-2 text-sm text-slate-600">
                    {story.likes_count ?? 0} likes • {story.comments_count ?? 0} comments
                  </div>
                </div>
                <p className="mt-6 max-w-3xl leading-7 text-slate-700">{story.body}</p>
              </article>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
