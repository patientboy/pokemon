"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Award, HardDrive } from "lucide-react";
import { LESSONS, LESSON_IDS } from "@/content/lessons";
import type { ProfileId, ReadingMode } from "@/content/types";
import { useProgress } from "@/lib/progress/provider";
import { completedLessonCount, PROFILE_LABELS, READING_LABELS, resetProfile, type ThemeChoice } from "@/lib/progress/store";
import { speechSupport } from "@/lib/narration/speech";
import { Alert } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { RadioCard, RadioGroup } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { WhoIsLearning } from "@/components/learn/lesson-player";

const noop = () => () => {};
const subscribeMotion = (cb: () => void) => {
  const m = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  m?.addEventListener?.("change", cb);
  return () => m?.removeEventListener?.("change", cb);
};

const Section = ({ title, children, id }: { title: string; children: ReactNode; id: string }) => (
  <section aria-labelledby={id} className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-card p-5">
    <h2 id={id} className="text-2xl">
      {title}
    </h2>
    {children}
  </section>
);

export function SettingsPanel() {
  const { store, update, saveStatus, ready } = useProgress();
  const speech = useSyncExternalStore(noop, speechSupport, () => "unsupported" as const);
  const deviceReduced = useSyncExternalStore(subscribeMotion, () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, () => false);

  return (
    <div className="flex flex-col gap-5">
      <Alert variant={saveStatus === "saved" ? "success" : "info"}>
        <HardDrive aria-hidden />
        <p>
          {!ready
            ? "Loading your settings…"
            : saveStatus === "saved"
              ? "Saved on this device and browser. Nothing is sent anywhere."
              : saveStatus === "unknown-version"
                ? "Progress saved by a newer version of this app was found. To keep it safe, we won't change it. Progress will not be saved right now."
                : "Progress will not be saved in this browser (it may be in private mode or storage is blocked). You can still learn and play."}
        </p>
      </Alert>

      <Section title="Whose progress?" id="who">
        <p className="text-base">Lessons you finish are saved for this learner. There are no names or accounts.</p>
        <RadioGroup value={store.selectedProfile} onValueChange={(v) => update((s) => ({ ...s, selectedProfile: v as ProfileId }))} aria-label="Progress profile" className="sm:grid-cols-2">
          {(["junior", "parent"] as ProfileId[]).map((p) => (
            <RadioCard key={p} value={p}>
              {PROFILE_LABELS[p]} <span className="font-normal text-muted-foreground">({completedLessonCount(store.profiles[p], LESSON_IDS)} of {LESSONS.length} lessons)</span>
            </RadioCard>
          ))}
        </RadioGroup>
      </Section>

      <Section title="How should we explain things?" id="reading">
        <p className="text-base">This changes the words you see. It does not change whose progress is saved.</p>
        <RadioGroup value={store.readingMode} onValueChange={(v) => update((s) => ({ ...s, readingMode: v as ReadingMode }))} aria-label="Reading mode">
          <RadioCard value="junior">
            {READING_LABELS.junior}: <span className="font-normal">short sentences, one step at a time</span>
          </RadioCard>
          <RadioCard value="parent">
            {READING_LABELS.parent}: <span className="font-normal">more detail, rule notes, and sources</span>
          </RadioCard>
          <RadioCard value="together">
            {READING_LABELS.together}: <span className="font-normal">Junior words plus grown-up notes</span>
          </RadioCard>
        </RadioGroup>
        {store.readingMode === "together" && <WhoIsLearning />}
      </Section>

      <Section title="Sound and motion" id="sound">
        <div className="flex min-h-12 items-center justify-between gap-4">
          <Label htmlFor="read-aloud">Show “Read to me” buttons</Label>
          <Switch id="read-aloud" checked={store.preferences.readAloud} onCheckedChange={(v) => update((s) => ({ ...s, preferences: { ...s.preferences, readAloud: v } }))} />
        </div>
        <p className="text-sm text-muted-foreground">
          {speech === "supported"
            ? "Uses your browser's built-in voice. Every word is also on screen."
            : "Read-aloud isn't available in this browser. Every word is on screen, so you can still learn."}
        </p>
        <div className="flex min-h-12 items-center justify-between gap-4">
          <Label htmlFor="reduce-motion">Less motion</Label>
          <Switch id="reduce-motion" checked={store.preferences.reduceMotion || deviceReduced} disabled={deviceReduced} onCheckedChange={(v) => update((s) => ({ ...s, preferences: { ...s.preferences, reduceMotion: v } }))} />
        </div>
        {deviceReduced && <p className="text-sm text-muted-foreground">Your device asks for reduced motion, so animations stay off.</p>}
      </Section>

      <Section title="Colors" id="theme">
        <RadioGroup value={store.preferences.theme} onValueChange={(v) => update((s) => ({ ...s, preferences: { ...s.preferences, theme: v as ThemeChoice } }))} aria-label="Color theme" className="sm:grid-cols-3">
          <RadioCard value="system">Match my device</RadioCard>
          <RadioCard value="light">Light</RadioCard>
          <RadioCard value="dark">Dark</RadioCard>
        </RadioGroup>
      </Section>

      <Section title="Badges and reset" id="reset">
        <div className="grid gap-4 md:grid-cols-2">
          {(["junior", "parent"] as ProfileId[]).map((p) => {
            const badges = LESSONS.filter((l) => store.profiles[p].badges.includes(l.badge.id));
            return (
              <div key={p} className="flex flex-col gap-3 rounded-xl border-2 border-border p-4">
                <h3 className="text-xl">{PROFILE_LABELS[p]}</h3>
                <div className="flex flex-wrap gap-2">
                  {badges.length === 0 && <p className="text-base text-muted-foreground">No badges yet. They appear after each lesson.</p>}
                  {badges.map((l) => (
                    <Badge key={l.id} variant="secondary">
                      <Award className="size-4" aria-hidden /> {l.badge.label}
                    </Badge>
                  ))}
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="self-start">
                      Reset {PROFILE_LABELS[p]} progress
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogTitle>Reset {PROFILE_LABELS[p]} progress?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This clears {PROFILE_LABELS[p]}&apos;s lessons, badges, and practice on this device. {PROFILE_LABELS[p === "junior" ? "parent" : "junior"]}&apos;s progress and your settings stay. This can&apos;t be undone.
                    </AlertDialogDescription>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep it</AlertDialogCancel>
                      <AlertDialogAction onClick={() => update((s) => resetProfile(s, p))}>Reset {PROFILE_LABELS[p]}</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
