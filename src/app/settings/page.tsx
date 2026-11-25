import type { Metadata } from "next";
import { SettingsPanel } from "@/components/settings-panel";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl sm:text-4xl">Settings</h1>
        <p className="text-lg">Choose whose progress to save, how much detail to show, and how the app looks and sounds.</p>
      </header>
      <SettingsPanel />
    </div>
  );
}
