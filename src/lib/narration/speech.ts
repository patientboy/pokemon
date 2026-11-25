"use client";

/**
 * Optional read-aloud using the browser's built-in Web Speech API
 * (window.speechSynthesis). Nothing is sent to a custom speech service by
 * this app, but browsers may use their own voices, which can be online.
 * Learning never depends on audio.
 */

export type SpeechSupport = "supported" | "unsupported";

export function speechSupport(): SpeechSupport {
  if (typeof window === "undefined") return "unsupported";
  return "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function" ? "supported" : "unsupported";
}

export function stopSpeaking() {
  try {
    if (speechSupport() === "supported") window.speechSynthesis.cancel();
  } catch {
    /* ignore browser speech errors */
  }
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  try {
    const voices = window.speechSynthesis.getVoices();
    return voices.find((v) => v.lang?.toLowerCase().startsWith("en") && v.localService) ?? voices.find((v) => v.lang?.toLowerCase().startsWith("en"));
  } catch {
    return undefined;
  }
}

/** Speak text. Cancels anything already playing. Resolves false if speech is unavailable or fails. */
export function speak(text: string, onEnd?: () => void): boolean {
  if (speechSupport() !== "supported" || !text.trim()) return false;
  try {
    window.speechSynthesis.cancel();
    const u = new window.SpeechSynthesisUtterance(text);
    u.rate = 0.9;
    u.pitch = 1.05;
    const v = pickVoice();
    if (v) u.voice = v;
    u.onend = () => onEnd?.();
    u.onerror = () => onEnd?.();
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    return false;
  }
}
