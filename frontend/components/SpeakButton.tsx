"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { textToSpeech } from "@/lib/api";
import { Volume2, Loader2 } from "lucide-react";

export default function SpeakButton({ text }: { text: string }) {
  const { token } = useAuth();
  const { locale } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  async function handleClick() {
    if (!token || !text || loading) return;
    setError(false);
    setLoading(true);
    try {
      const audioBase64 = await textToSpeech(text, locale, token);
      if (!audioBase64) {
        setError(true);
        return;
      }
      const audio = new Audio(`data:audio/wav;base64,${audioBase64}`);
      await audio.play();
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      title="Listen to recommendation"
      className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-slate-200 text-green-700 hover:bg-green-50 transition disabled:opacity-50 flex-shrink-0"
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
      {error && <span className="sr-only">Failed to load audio</span>}
    </button>
  );
}