// The gallery: every component under each built-in theme, light and dark, as an app sees them. It
// imports ui only through its export names, as an app does.

import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";
import { Window } from "nsh/desktop";
import { applyTheme } from "xshell-ui";
import apple from "xshell-ui/themes/apple";
import shellUi from "xshell-ui/themes/shellui";

const THEMES = [
  { label: "Shell UI", file: shellUi },
  { label: "Apple", file: apple },
] as const;

function ThemePicker() {
  const chosen = signal<string>(THEMES[0].label);
  applyTheme(THEMES[0].file);
  return (
    <View class="flex-row gap-2">
      <Each of={[...THEMES]}>
        {(theme) => (
          <BaseButton
            selected={chosen() === theme().label}
            onPress={() => {
              chosen.set(theme().label);
              applyTheme(theme().file);
            }}
            class="selected:bg-accent rounded-(--radius-control) px-3 py-1"
          >
            <Text class="text-foreground text-(length:--text-label) leading-(--text-label--line-height)">
              {theme().label}
            </Text>
          </BaseButton>
        )}
      </Each>
    </View>
  );
}

function App() {
  return (
    <View class="bg-background flex-1 gap-6 p-6">
      <Text class="text-foreground text-(length:--text-headline) leading-(--text-headline--line-height)">
        ui.xshell
      </Text>
      <ThemePicker />
    </View>
  );
}

mount(() => <Window id="main">{App}</Window>);
