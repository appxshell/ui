// The gallery: every component under each built-in theme, light and dark, as an app sees them. It
// imports ui only through its export names, as an app does.

import { mount, setColorScheme, signal, untracked, View } from "nsh";
import { Window } from "nsh/desktop";
import { applyTheme, Button, ListRow, TextField } from "xshell-ui";
import { type Accent } from "xshell-ui/theme";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

const THEMES = { "Shell UI": shellUi, Apple: apple } as const;
type ThemeName = keyof typeof THEMES;

/** DSH Shell's product color (brand/products.json in appxshell/xshell.app), to show Shell UI's accent. */
const DSH: Accent = { light: "oklch(0.5915 0.2202 269.602)", dark: "oklch(0.6938 0.1604 272.175)" };

function App() {
  const theme = signal<ThemeName>("Shell UI");
  const accent = signal(false);
  const dark = signal(false);
  const name = signal("");
  const folder = signal("Inbox");
  const apply = () => applyTheme(THEMES[theme()], { accent: accent() ? DSH : undefined });
  untracked(apply);
  return (
    <View class="bg-background flex-1 gap-4 p-6">
      <View class="flex-row flex-wrap gap-2">
        <Each of={Object.keys(THEMES) as ThemeName[]}>
          {(t) => (
            <Button
              label={t()}
              variant={theme() === t() ? "primary" : "secondary"}
              onPress={() => {
                theme.set(t());
                apply();
              }}
            />
          )}
        </Each>
        <Button
          label={accent() ? "No product color" : "DSH Shell color"}
          variant="plain"
          onPress={() => {
            accent.set(!accent());
            apply();
          }}
        />
        <Button
          label={dark() ? "Light" : "Dark"}
          variant="plain"
          onPress={() => {
            dark.set(!dark());
            setColorScheme(dark() ? "dark" : "light");
          }}
        />
      </View>
      <View class="flex-row flex-wrap gap-2">
        <Button label="Save" variant="primary" />
        <Button label="Cancel" />
        <Button label="Skip" variant="plain" />
        <Button label="Delete" variant="destructive" />
        <Button label="Saving" busy />
        <Button label="Disabled" disabled />
      </View>
      <View class="gap-2">
        <TextField
          accessibilityLabel="Name"
          placeholder="Your name"
          value={name()}
          onValueChange={(v) => name.set(v)}
        />
        <TextField accessibilityLabel="Invalid" invalid defaultValue="Wrong" />
        <TextField accessibilityLabel="Read only" readOnly defaultValue="Read only" />
      </View>
      <View>
        <Each of={["Inbox", "Sent", "Archive"]}>
          {(f) => (
            <ListRow
              title={f()}
              subtitle={f() === "Inbox" ? "3 unread" : undefined}
              selected={folder() === f()}
              onPress={() => folder.set(f())}
            />
          )}
        </Each>
      </View>
    </View>
  );
}

mount(() => <Window id="main">{App}</Window>);
