"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { translateText } from "@/lib/api";

// Cache of finished translations: "locale::originalText" -> translatedText
const translationCache = new Map<string, string>();

// Cache of IN-FLIGHT requests, so identical text mounted many times at once
// (e.g. 20 alerts with the same message) shares ONE network call instead of
// firing duplicate requests that flood the API and fail from rate limiting.
const pendingRequests = new Map<string, Promise<string>>();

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

    const requestId = ++lastRequestId.current;

    // Reuse an in-flight request for the same text+locale instead of
    // starting a new one -- this is what fixes the flood/race condition.
    let requestPromise = pendingRequests.get(cacheKey);
    if (!requestPromise) {
      requestPromise = translateText(originalText, locale, token);
      pendingRequests.set(cacheKey, requestPromise);
    }

    requestPromise
      .then((result) => {
        translationCache.set(cacheKey, result);
        if (requestId === lastRequestId.current) {
          setTranslated(result);
        }
      })
      .catch(() => {
        if (requestId === lastRequestId.current) {
          setTranslated(originalText);
        }
      })
      .finally(() => {
        pendingRequests.delete(cacheKey);
      });
  }, [originalText, locale, token]);

  return translated;
}























// "use client";

// import { useEffect, useState, useRef } from "react";
// import { useAuth } from "@/context/AuthContext";
// import { useLanguage } from "@/context/LanguageContext";
// import { translateText } from "@/lib/api";

// // In-memory cache shared across all components using this hook,
// // keyed as "locale::originalText" -> translatedText.
// // Prevents re-translating the same farm name / text repeatedly,
// // which would otherwise waste Sarvam AI API calls on every render.
// const translationCache = new Map<string, string>();

// export function useTranslatedText(originalText: string | undefined | null): string {
//   const { locale } = useLanguage();
//   const { token } = useAuth();
//   const [translated, setTranslated] = useState(originalText || "");
//   const lastRequestId = useRef(0);

//   useEffect(() => {
//     if (!originalText) {
//       setTranslated("");
//       return;
//     }

//     // English is the source language -- no translation needed
//     if (locale === "en") {
//       setTranslated(originalText);
//       return;
//     }

//     if (!token) {
//       setTranslated(originalText);
//       return;
//     }

//     const cacheKey = `${locale}::${originalText}`;
//     const cached = translationCache.get(cacheKey);
//     if (cached) {
//       setTranslated(cached);
//       return;
//     }

//     // Guard against out-of-order responses if text/locale changes quickly
//     const requestId = ++lastRequestId.current;

//     translateText(originalText, locale, token)
//       .then((result) => {
//         if (requestId === lastRequestId.current) {
//           translationCache.set(cacheKey, result);
//           setTranslated(result);
//         }
//       })
//       .catch(() => {
//         // On failure, fall back to showing the original English text
//         if (requestId === lastRequestId.current) {
//           setTranslated(originalText);
//         }
//       });
//   }, [originalText, locale, token]);

//   return translated;
// }