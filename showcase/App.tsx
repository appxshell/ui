// The showcase: whole pages that check the App X Shell design language, where the gallery checks one component at a time.
// Each page is the window itself, with nothing around it: the app's home with its own title bar and sidebar, and the
// product's website.

import { effect, mount, signal, View, windowSize } from "nsh";
import { currentWindow, isAvailable as desktopAvailable } from "nsh/desktop";
import { ToastViewport, windowBackdrop, windowProps } from "xshell-ui";

import { accentPicture } from "./lib/picture";
import { accentColor } from "./lib/themes";
import { Home } from "./pages/Home";
import { Landing } from "./pages/Landing";
import type { WindowFrame } from "./parts/Frame";
import { createLook, LookButton } from "./parts/Look";

function App() {
  const page = signal<"home" | "landing">("home");
  const look = createLook();
  if (desktopAvailable) {
    const win = currentWindow();
    effect(() => win.set(windowProps()));
  }
  const picture = () => accentPicture(accentColor(look.accent(), look.theme()));
  const settings: WindowFrame["settings"] = (place) => (
    <LookButton look={look} align={place === "sidebar" ? "start" : "end"} onPicture={place === "field"} />
  );
  const frame = (next: "home" | "landing"): WindowFrame => ({
    settings,
    onLeave: () => page.set(next),
  });

  return (
    <View
      class={windowBackdrop() === "none" ? "bg-background min-h-0 min-w-0 flex-1" : "min-h-0 min-w-0 flex-1"}
      style={{ paddingTop: desktopAvailable ? 0 : "env(safe-area-inset-top)" }}
    >
      <If when={page() === "home"} else={<Landing picture={picture()} frame={frame("home")} />}>
        <Home picture={picture()} frame={frame("landing")} />
      </If>
      <ToastViewport placement={windowSize().width < 720 ? "topCenter" : "bottomRight"} />
    </View>
  );
}

mount(() => <App />);
