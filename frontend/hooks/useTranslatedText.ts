"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { translateText } from "@/lib/api";

// In-memory cache shared across all components using this hook,
// keyed as "locale::originalText" -> translatedText.
// Prevents re-translating the same farm name / text repeatedly,
// which would otherwise waste Sarvam AI API calls on every render.
const translationCache = new Map<string, string>();

export function useTranslatedText(originalText: string | undefined | null): string {
  const { locale } = useLanguage();
  const { token } = useAuth();
  const [translated, setTranslated] = useState(originalText || "");
  const lastRequestId = useRef(0);

  useEffect(() => {
    if (!originalText) {
      setTranslated("");
      return;
    }

    // English is the source language -- no translation needed
    if (locale === "en") {
      setTranslated(originalText);
      return;
    }

    if (!token) {
      setTranslated(originalText);
      return;
    }

    const cacheKey = `${locale}::${originalText}`;
    const cached = translationCache.get(cacheKey);
    if (cached) {
      setTranslated(cached);
      return;
    }

    // Guard against out-of-order responses if text/locale changes quickly
    const requestId = ++lastRequestId.current;

    translateText(originalText, locale, token)
      .then((result) => {
        if (requestId === lastRequestId.current) {
          translationCache.set(cacheKey, result);
          setTranslated(result);
        }
      })
      .catch(() => {
        // On failure, fall back to showing the original English text
        if (requestId === lastRequestId.current) {
          setTranslated(originalText);
        }
      });
  }, [originalText, locale, token]);

  return translated;
}