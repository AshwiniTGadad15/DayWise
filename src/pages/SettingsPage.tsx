import { Monitor, Moon, Sun } from "lucide-react";
import { PageMotion } from "../components/PageMotion";
import { useTheme } from "../hooks/useTheme";
import type { ThemePreference } from "../types";

const options: { value: ThemePreference; label: string; description: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", description: "Warm and clear, all day long.", icon: Sun },
  { value: "dark", label: "Dark", description: "A softer view for quieter moments.", icon: Moon },
  { value: "system", label: "System", description: "Follow your device preference.", icon: Monitor },
];

export function SettingsPage() {
  const { preference, setPreference } = useTheme();
  return (
    <PageMotion>
      <div className="standard-page settings-page">
        <div className="page-heading-block">
          <span className="eyebrow">MAKE IT YOURS</span>
          <h1>Settings</h1>
          <p>A few small choices to make Daywise feel like your space.</p>
        </div>
        <section className="settings-section">
          <div className="settings-section-heading">
            <div><h2>Appearance</h2><p>Choose how Daywise looks on this device.</p></div>
            <span className="settings-badge">Saved on this device</span>
          </div>
          <fieldset className="theme-options">
            <legend className="sr-only">Theme preference</legend>
            {options.map(({ value, label, description, icon: Icon }) => (
              <label className={`theme-option${preference === value ? " selected" : ""}`} key={value}>
                <input
                  type="radio"
                  name="theme"
                  value={value}
                  checked={preference === value}
                  onChange={() => setPreference(value)}
                />
                <span className="theme-option-icon"><Icon size={18} /></span>
                <span className="theme-option-copy"><strong>{label}</strong><small>{description}</small></span>
                <span className="theme-radio" />
              </label>
            ))}
          </fieldset>
          <p className="settings-footnote">Your preference is stored in this browser and is not sent anywhere.</p>
        </section>
        <section className="settings-section settings-placeholder">
          <div><h2>Notifications</h2><p>Notification preferences will be available when Daywise accounts are connected.</p></div>
          <span className="coming-soon-pill">COMING LATER</span>
        </section>
        <section className="settings-section settings-placeholder">
          <div><h2>Connected services</h2><p>No external services are connected in this frontend preview.</p></div>
          <span className="coming-soon-pill">NONE CONNECTED</span>
        </section>
      </div>
    </PageMotion>
  );
}
