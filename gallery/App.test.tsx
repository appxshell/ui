// The gallery opens and switches across Theme, Appearance, Product line, density and contrast,
// and adapts its shell cleanly for phone viewports.

import { expect, open, test } from "nsh/test";
import { BASE_MATERIALS, DERIVED_MATERIALS } from "xshell-ui/theme";

/** The rows of the material matrix. */
const MATERIAL_ROWS = [...BASE_MATERIALS, ...DERIVED_MATERIALS];

test("1. desktop gallery renders all 25 atoms and switches across all axes", async () => {
  const app = await open("./App.tsx", { platform: "macos", width: 1120, height: 920 });
  await app.waitFor("text:Save");
  const desktopHeight = app.layout("id:demo-primary")?.height ?? 0;
  expect(desktopHeight).toBe(32);

  await app.press("id:nav-density-compact");
  await app.waitUntil(() => app.layout("id:demo-primary")?.height === 24);

  await app.press("id:nav-density-touch");
  await app.waitUntil(() => app.layout("id:demo-primary")?.height === 44);

  await app.press("id:nav-density-comfortable");
  await app.waitUntil(() => app.layout("id:demo-primary")?.height === desktopHeight);

  await app.press("id:nav-theme-winui");
  await app.press("id:nav-theme-material");
  await app.press("id:nav-theme-apple");
  await app.press("id:nav-theme-shellui");
  await app.press("id:nav-product-dsh");
  // A primary button of glass takes the product's color
  const fill = () => app.viewStyle("id:filled-save-css")?.backgroundColor;
  const onDsh = fill();
  expect(onDsh).toBeDefined();
  await app.press("id:nav-product-notes");
  await app.waitUntil(() => fill() !== onDsh);
  await app.press("id:nav-product-dsh");
  await app.waitUntil(() => fill() === onDsh);
  // The panel playground draws what is picked and shows the code for it
  const code = () => app.texts("id:playground-code").join("");
  expect(code()).toBe('<Panel material="frost">');
  await app.press("id:playground-mist");
  await app.press("id:playground-tint-blue");
  await app.waitUntil(() => code().startsWith('<Panel material="mist" tint="'));
  await app.press("id:playground-reset");
  await app.press("id:playground-theme");
  await app.waitUntil(() => code() === "<Panel>");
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
  await app.press("id:nav-appearance-dark");
  await app.press("id:nav-contrast");
  expect(app.shows("id:button-on-picture")).toBe(true);
  expect(app.shows("id:demo-shortcut")).toBe(true);
  expect(app.shows("text:3 unread")).toBe(true);
  expect(app.shows("text:02 · Actions: Button · Toggle · Link")).toBe(true);
  expect(app.shows("text:04 · Choices & Range: Switch · Checkbox · Radio · Slider")).toBe(true);
  for (const name of MATERIAL_ROWS) expect(app.shows(`id:material-row-${name}`)).toBe(true);
  expect(app.shows("text:09 · Materials: Layers · Controls · Panel · Backends")).toBe(true);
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
