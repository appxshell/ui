// The gallery opens and switches across Theme, Appearance, Product line, Desktop/Mobile sizing and contrast,
// and adapts its shell cleanly for phone viewports.

import { expect, open, test } from "nsh/test";
import { GLASS_STYLES } from "xshell-ui";
import { BASE_MATERIALS, DERIVED_MATERIALS } from "xshell-ui/theme";

/** The rows of the material lab: every material, with tinted glass once per style. */
const MATERIAL_ROWS = [...BASE_MATERIALS, ...DERIVED_MATERIALS, ...GLASS_STYLES];

test("1. desktop gallery renders all 24 atoms and switches across all axes", async () => {
  const app = await open("./App.tsx", { platform: "macos", width: 1120, height: 920 });
  await app.waitFor("text:Save");
  const desktopHeight = app.layout("id:demo-primary")?.height ?? 0;
  expect(desktopHeight).toBe(28);

  await app.press("id:nav-density-mobile");
  await app.waitUntil(() => app.layout("id:demo-primary")?.height !== desktopHeight);
  const mobileHeight = app.layout("id:demo-primary")?.height ?? 0;
  expect(mobileHeight).toBe(44);

  await app.press("id:nav-density-desktop");
  await app.waitUntil(() => app.layout("id:demo-primary")?.height === desktopHeight);

  await app.press("id:nav-theme-winui");
  await app.press("id:nav-theme-material");
  await app.press("id:nav-theme-apple");
  await app.press("id:nav-theme-shellui");
  await app.press("id:nav-product-dsh");
  const drawnOn = () => DERIVED_MATERIALS.map((name) => app.texts(`id:material-row-${name}`).join());
  const onGlass = drawnOn();
  await app.press("id:nav-base-glass-clear");
  await app.waitUntil(() => drawnOn()[0] !== onGlass[0]);
  for (const [i, row] of drawnOn().entries()) expect(row).not.toBe(onGlass[i]);
  // The style of tinted glass is one choice for the whole page
  const tintedFill = () => app.viewStyle("id:tinted-save-css")?.backgroundColor;
  const lens = tintedFill();
  expect(lens).toBeDefined();
  await app.press("id:nav-glass-style-crystal");
  await app.waitUntil(() => tintedFill() !== lens);
  // One slider in the preferences bar moves every material on the page
  const parameters = () => MATERIAL_ROWS.map((name) => app.texts(`id:material-row-${name}`).join());
  const regular = parameters();
  await app.press("id:nav-appearance-light");
  // The bar comes last in focus order, so go backwards until the slider has the focus and takes the key
  const endOfSlider = async (stops: number): Promise<void> => {
    await app.keyboard.press("shift+tab");
    await app.keyboard.press("end");
    if (stops > 1 && parameters()[0] === regular[0]) await endOfSlider(stops - 1);
  };
  await endOfSlider(12);
  for (const [i, row] of parameters().entries()) expect(row).not.toBe(regular[i]);
  await app.press("id:nav-motion-reduced");
  await app.press("id:nav-locale-zh-CN");
  await app.press("id:nav-transparency");
  await app.press("id:nav-transparency");
  await app.press("id:nav-appearance-dark");
  await app.press("id:nav-contrast");
  expect(app.shows("id:demo-glass-btn")).toBe(true);
  expect(app.shows("id:demo-shortcut")).toBe(true);
  expect(app.shows("text:3 unread")).toBe(true);
  expect(app.shows("text:02 · Actions: Button · Toggle · Link")).toBe(true);
  expect(app.shows("text:04 · Choices & Range: Switch · Checkbox · Radio · Slider")).toBe(true);
  for (const name of MATERIAL_ROWS) expect(app.shows(`id:material-row-${name}`)).toBe(true);
  expect(app.shows("text:11 · System Materials: Liquid Glass · Backdrops")).toBe(true);
});

test("2. mobile iOS gallery boots in touch sizing with no horizontal overflow", async () => {
  const app = await open("./App.tsx", { platform: "ios" });
  await app.waitFor("id:nav-mobile-controls");
  expect(app.layout("id:demo-primary")?.height).toBe(44);
  const scrollWidth = app.layout("id:gallery-scroll")?.width ?? 0;
  const contentWidth = app.layout("id:gallery-content")?.width ?? 0;
  expect(contentWidth).toBeLessThanOrEqual(scrollWidth);

  // Mobile header badge and Controls toggle must not overlap or clip outside the viewport.
  const badge = app.layout("id:nav-theme-badge")!;
  const controls = app.layout("id:nav-mobile-controls")!;
  expect(badge.x + badge.width).toBeLessThanOrEqual(controls.x);
  expect(controls.x + controls.width).toBeLessThanOrEqual(scrollWidth);

  // Intensity stays in reach while the drawer is closed.
  expect(app.shows("id:nav-intensity")).toBe(true);

  // Theme & Appearance controls live inside the expandable Controls drawer on mobile.
  await app.press("id:nav-mobile-controls");
  await app.waitFor("id:nav-theme-apple");
  // On iOS, native OS controls only activate for Apple theme (never Shell UI / WinUI / Material).
  expect(app.shows("id:nav-native")).toBe(false);
  await app.press("id:nav-theme-apple");
  await app.waitFor("text:Apple");
  expect(app.shows("id:nav-native")).toBe(true);
  await app.press("id:nav-theme-material");
  await app.waitUntil(() => !app.shows("id:nav-native"));
  await app.press("id:nav-appearance-dark");
});

test("3. upgraded atom capabilities work end-to-end", async () => {
  const app = await open("./App.tsx", { platform: "macos" });
  await app.waitFor("id:demo-cb-group-all");

  // CheckboxGroup select-all parent linkage: starts mixed (2/3), press selects all (3/3), press clears (0/3).
  expect(app.accessibility("id:demo-cb-group-all")?.checked).toBe("mixed");
  await app.press("id:demo-cb-group-all");
  expect(app.accessibility("id:demo-cb-group-all")?.checked).toBe("true");
  expect(app.accessibility("id:demo-cb-group-mosh")?.checked).toBe("true");
  await app.press("id:demo-cb-group-all");
  expect(app.accessibility("id:demo-cb-group-all")?.checked).toBe("false");
  expect(app.accessibility("id:demo-cb-group-ssh")?.checked).toBe("false");

  // ToggleGroup multi-select toggles items independently.
  expect(app.accessibility("id:demo-toggle-group-keepalive")?.pressed).toBe("false");
  await app.press("id:demo-toggle-group-keepalive");
  expect(app.accessibility("id:demo-toggle-group-keepalive")?.pressed).toBe("true");

  // FieldContext propagates invalid state automatically from Field error to child TextField (draws destructive edge).
  const normalEdge = app.viewStyle("id:demo-host-container")?.borderColors?.[0];
  const propagatedEdge = app.viewStyle("id:demo-field-ctx-token-container")?.borderColors?.[0];
  expect(propagatedEdge).toBeDefined();
  expect(propagatedEdge).not.toBe(normalEdge);

  // Range Slider readout & semantic Progress headers are rendered.
  expect(app.shows("text:25%–75%")).toBe(true);
  expect(app.shows("text:Tunnel verified (success)")).toBe(true);

  // Async Button automatically enters busy state while its Promise is pending.
  await app.press("id:demo-async-btn");
  expect(app.accessibility("id:demo-async-btn")?.busy).toBe(true);
});
