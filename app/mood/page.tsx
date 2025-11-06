'use client';

import { useState, useEffect, useTransition } from 'react';
import { logMood } from '@/app/actions';
import { supabaseBrowser } from '@/lib/supabaseBrowser';
import { motion, AnimatePresence } from 'framer-motion';

export default function MoodPage() {
  const [moods, setMoods] = useState<any[]>([]);
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState('😊');
  const [note, setNote] = useState('');

  // ─── Load mood history ───────────────────────────────
  useEffect(() => {
    const supabase = supabaseBrowser();
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('moods')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setMoods(data || []);
    };
    load();
  }, []);

  // ─── Handle form submit ──────────────────────────────
  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      await logMood(formData);
      setNote('');
      setSelected('😊');
      window.location.reload();
    });
  };

  // ─── Mood options ────────────────────────────────────
  const moodOptions = [
    { emoji: '😄', label: 'Happy' },
    { emoji: '😊', label: 'Calm' },
    { emoji: '😐', label: 'Neutral' },
    { emoji: '😔', label: 'Low' },
    { emoji: '😡', label: 'Frustrated' },
  ];

  // ─── Page render ─────────────────────────────────────
  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-indigo-100 p-6 md:p-10 space-y-10">
      {/* HEADER */}
      <section className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          Mood & Mindfulness
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto text-sm">
          Track how you feel each day. Expressing emotions helps build
          awareness and keeps your mental wellness balanced 💜
        </p>
      </section>

      {/* FORM */}
      <motion.section
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl mx-auto bg-white border border-indigo-100 rounded-2xl shadow-xl p-6 space-y-6"
      >
        <h2 className="text-xl font-semibold text-gray-800">
          How are you feeling today?
        </h2>

        <form
          action={(formData) => handleSubmit(formData)}
          className="space-y-5"
        >
          <div className="flex justify-between gap-2 sm:gap-3 overflow-x-auto pb-2">
            {moodOptions.map((m) => (
              <button
                key={m.emoji}
                type="button"
                onClick={() => setSelected(m.emoji)}
                name="mood"
                value={m.emoji}
                className={`text-3xl transition transform ${
                  selected === m.emoji
                    ? 'scale-125 drop-shadow-sm'
                    : 'opacity-60 hover:opacity-100'
                }`}
              >
                {m.emoji}
              </button>
            ))}
            <input type="hidden" name="mood" value={selected} />
          </div>

          <textarea
            name="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Add a short note about your mood..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-indigo-400 outline-none resize-none text-sm"
          />

          <button
            type="submit"
            disabled={pending}
            className="w-full py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {pending ? 'Logging...' : 'Log Mood'}
          </button>
        </form>
      </motion.section>

      {/* HISTORY */}
      <section className="max-w-3xl mx-auto space-y-5">
        <h2 className="text-lg font-semibold text-gray-800 text-center">
          Your Mood History
        </h2>
        <AnimatePresence>
          {moods.length === 0 ? (
            <p className="text-gray-500 text-center">
              No mood logs yet — start tracking how you feel.
            </p>
          ) : (
            <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 shadow-sm bg-white">
              {moods.map((m) => (
                <motion.li
                  key={m.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-between items-center p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{m.mood}</span>
                    <div>
                      <p className="text-gray-800 text-sm font-medium">
                        {m.note || 'No note added'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(m.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>
          )}
        </AnimatePresence>
      </section>

      {/* FOOTNOTE */}
      <section className="text-center text-xs text-gray-500 mt-10">
        <p>
          Your moods remain private and secure — shared only between you and
          yourself.
        </p>
      </section>
    </main>
  );
}
