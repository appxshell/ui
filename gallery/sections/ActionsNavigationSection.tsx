// Gallery Sections 02 & 03: Chrome ListRow sidebar, Actions (Button, Toggle, Link),
// and Navigation (Tabs, SegmentedControl).

import { signal, View } from "nsh";
import {
  Badge,
  Bar,
  Button,
  Card,
  Icon,
  IconButton,
  Link,
  ListRow,
  Progress,
  SegmentedControl,
  Separator,
  Spinner,
  springSpec,
  Tabs,
  Text,
  Toggle,
  ToggleGroup,
} from "xshell-ui";

/** The solid buttons next to those of tinted glass, in the style chosen in the preferences bar. */
function TintedButtons() {
  return (
    <View class="gap-2">
      <Each of={["solid", "glass-tinted"] as const} key={(name) => name}>
        {(name) => {
          const material = () => {
            const kind = name();
            return kind === "solid" ? undefined : kind;
          };
          return (
            <View class="flex-row flex-wrap items-center gap-2">
              <View class="bg-card w-24 items-center rounded-(--radius-control) px-1.5 py-0.5">
                <Text role="caption" mono>
                  {name()}
                </Text>
              </View>
              <Button label="Save" variant="primary" material={material()} icon={<Icon name="check" size={14} />} />
              <Button label="Delete" variant="destructive" material={material()} />
              <Button label="Neutral" material={material()} />
              <Button label="Disabled" variant="primary" material={material()} disabled />
            </View>
          );
        }}
      </Each>
    </View>
  );
}

export function ActionsNavigationSection(props: { narrow: boolean }) {
  const folder = signal("Inbox");
  const progressVal = signal(68);
  const sweeping = signal(false);
  const pinned = signal(true);
  const shieldOn = signal(true);
  const filterOn = signal(false);
  const toggleStyles = signal<string[]>(["tls", "gzip"]);
  const toolbarIcons = signal<string[]>(["prompt", "shield"]);

  const tabTheme = signal<"overview" | "controls" | "tokens">("overview");
  const tabLine = signal<"a" | "b" | "c">("a");
  const tabPill = signal<"a" | "b" | "c">("a");
  const tabVert = signal<"net" | "keys" | "logs">("net");
  const segDefault = signal<"auto" | "fast" | "safe">("auto");
  const segIcons = signal<"desktop" | "mobile">("desktop");

  const springSummary = () => {
    const snappy = springSpec("snappy");
    const smooth = springSpec("smooth");
    const bouncy = springSpec("bouncy");
    return `snappy ${snappy.stiffness}/${snappy.damping} · smooth ${smooth.stiffness}/${smooth.damping} · bouncy ${bouncy.stiffness}/${bouncy.damping}`;
  };

  return (
    <View class={props.narrow ? "gap-4" : "flex-row flex-wrap gap-4"}>
      <Bar placement="floating" class="p-(--space-control-x)">
        <View class={props.narrow ? "w-full gap-2" : "w-64 gap-2"}>
          <View class="flex-row items-center justify-between px-2 pt-1">
            <Text role="caption" tone="muted">
              LISTROW · CHROME
            </Text>
            <Badge tone="success" label="Direct · 12 ms" />
          </View>
          <View>
            <Each of={["Inbox", "Sent", "Archive"]} key={(name) => name}>
              {(f) => (
                <ListRow
                  title={f()}
                  subtitle={f() === "Inbox" ? "3 unread" : undefined}
                  leading={
                    <Icon
                      name={f() === "Inbox" ? "prompt" : f() === "Sent" ? "sparkles" : "shield"}
                      size={14}
                      tone={folder() === f() ? "accent" : "muted"}
                    />
                  }
                  trailing={
                    <If when={f() === "Inbox"}>
                      <Badge tone="accent" label="3" />
                    </If>
                  }
                  accessory={<Icon name="chevron-right" size={14} tone="muted" />}
                  selected={folder() === f()}
                  onPress={() => folder.set(f())}
                />
              )}
            </Each>
            <ListRow title="Disabled row" subtitle="Locked by policy" disabled />
          </View>
          <View class="gap-1.5 px-1">
            <ListRow
              class="border-border bg-card border-(length:--stroke-hairline)"
              title="Bordered row"
              trailing={<Badge tone="info" label="custom class" />}
            />
            <ListRow class="bg-muted" title="Muted row" trailing={<Badge label="bg-muted" />} />
          </View>
          <Separator />
          <View class="gap-2 px-2 pb-1">
            <View class="flex-row items-center justify-between">
              <Text role="caption" tone="muted">
                Tunnel sync
              </Text>
              <Text role="caption" mono tabular tone="muted">
                {sweeping() ? "Sweeping" : `${progressVal()}%`}
              </Text>
            </View>
            <Progress value={progressVal()} indeterminate={sweeping()} accessibilityLabel="Tunnel sync" />
            <View class="flex-row items-center gap-1.5 pt-0.5">
              <Button
                label="-20"
                onPress={() => {
                  sweeping.set(false);
                  progressVal.set(Math.max(0, progressVal() - 20));
                }}
              />
              <Button
                label="+20"
                onPress={() => {
                  sweeping.set(false);
                  progressVal.set(Math.min(100, progressVal() + 20));
                }}
              />
              <Toggle label="Sweep" pressed={sweeping()} onChange={({ pressed: v }) => sweeping.set(v)} />
            </View>
          </View>
        </View>
      </Bar>

      <View class={props.narrow ? "w-full gap-4" : "min-w-80 flex-1 gap-4"}>
        {/* 02 · ACTIONS: BUTTON · TOGGLE · LINK */}
        <Card class="p-(--space-container)">
          <View class="w-full min-w-0 gap-3">
            <View class="w-full min-w-0 flex-row flex-wrap items-center justify-between gap-2">
              <View class="min-w-0 flex-1 gap-0.5">
                <Text role="title" headingLevel={2}>
                  02 · Actions: Button · Toggle · Link
                </Text>
                <Text role="caption" mono tabular tone="muted">
                  Springs · {springSummary()}
                </Text>
              </View>
              <View class="shrink-0 flex-row items-center gap-2">
                <Spinner size={14} accessibilityLabel="Connecting" />
                <Badge tone="warning" label="5 Button Looks" />
              </View>
            </View>

            <View class="flex-row flex-wrap items-center gap-2">
              <Button testID="demo-primary" label="Save" variant="primary" />
              <Button label="Secondary" variant="secondary" />
              <Button label="Outline" variant="outline" />
              <Button label="Ghost" variant="ghost" />
              <Button label="Delete" variant="destructive" />
              <Button label="Saving" busy />
              <Button
                testID="demo-async-btn"
                label="Async Sync"
                variant="outline"
                onPress={() => new Promise((resolve) => setTimeout(resolve, 1200))}
              />
              <Button label="Disabled" disabled />
            </View>

            <View class="flex-row flex-wrap items-center gap-2">
              <Text role="caption" tone="muted">
                ICON BUTTONS
              </Text>
              <IconButton variant="primary" accessibilityLabel="Add" icon={<Icon name="plus" size={14} />} />
              <IconButton variant="secondary" accessibilityLabel="Search" icon={<Icon name="search" size={14} />} />
              <IconButton
                variant="outline"
                class="rounded-full"
                accessibilityLabel="Settings"
                icon={<Icon name="settings" size={14} />}
              />
              <IconButton
                variant="ghost"
                class="rounded-full"
                accessibilityLabel="Sparkles"
                icon={<Icon name="sparkles" size={14} tone="accent" />}
              />
              <IconButton
                variant="destructive"
                class="rounded-full"
                accessibilityLabel="Close"
                icon={<Icon name="x" size={14} />}
              />
              <Button label="New" variant="primary" icon={<Icon name="plus" size={14} />} />
              <Button label="Settings" variant="secondary" icon={<Icon name="settings" />} />
            </View>

            <View class="gap-1.5">
              <Text role="caption" tone="muted">
                MATERIAL BUTTONS (ORTHOGONAL variant × material)
              </Text>
              <Card variant="inset" class="relative overflow-hidden p-3">
                <View class="pointer-events-none absolute inset-0 flex-row items-center justify-around opacity-85">
                  <View class="bg-primary size-12 rounded-full" />
                  <View class="bg-info size-10 rounded-(--radius-control)" />
                  <View class="bg-success size-12 rounded-full" />
                  <View class="bg-warning size-10 rounded-(--radius-control)" />
                  <View class="bg-destructive size-12 rounded-full" />
                </View>
                <View class="relative flex-row flex-wrap items-center gap-2">
                  <Button testID="demo-glass-btn" label="Glass" material />
                  <Button label="Glass Clear" material="glass-clear" />
                  <Button label="Primary Glass" variant="primary" material />
                  <Button label="Destructive" variant="destructive" material />
                  <Button label="Custom Lens" material={{ kind: "glass-clear", blur: 2, refract: 10 }} />
                  <IconButton
                    accessibilityLabel="Glass Sparkles"
                    material="glass-clear"
                    class="rounded-full"
                    icon={<Icon name="sparkles" size={14} />}
                  />
                  <IconButton
                    variant="primary"
                    accessibilityLabel="Glass Add"
                    material
                    class="rounded-full"
                    icon={<Icon name="plus" size={14} />}
                  />
                </View>
              </Card>
            </View>

            <View class="gap-1.5">
              <Text role="caption" tone="muted">
                TINTED GLASS (one per view · its style is the app's choice)
              </Text>
              <View class={props.narrow ? "gap-3" : "flex-row gap-3"}>
                <Card class={props.narrow ? "p-3" : "min-w-0 flex-1 p-3"}>
                  <TintedButtons />
                </Card>
                <Card
                  variant="inset"
                  class={props.narrow ? "relative overflow-hidden p-3" : "relative min-w-0 flex-1 overflow-hidden p-3"}
                >
                  <View class="pointer-events-none absolute inset-0 flex-row">
                    <View class="bg-warning flex-1" />
                    <View class="bg-destructive flex-1" />
                    <View class="bg-info flex-1" />
                    <View class="bg-success flex-1" />
                  </View>
                  <View class="relative">
                    <TintedButtons />
                  </View>
                </Card>
              </View>
            </View>

            <View class="flex-row flex-wrap items-center gap-2">
              <Text role="caption" tone="muted">
                TOGGLE & GROUP
              </Text>
              <Toggle
                accessibilityLabel="Toggle shield"
                pressed={shieldOn()}
                onChange={({ pressed: v }) => shieldOn.set(v)}
                icon={<Icon name="shield" size={14} tone={shieldOn() ? "accent" : "muted"} />}
              />
              <Toggle
                accessibilityLabel="Toggle filter"
                variant="ghost"
                pressed={filterOn()}
                onChange={({ pressed: v }) => filterOn.set(v)}
                icon={<Icon name="search" size={14} tone={filterOn() ? "accent" : "muted"} />}
              />
              <Toggle
                accessibilityLabel="Pin session"
                variant="ghost"
                pressed={pinned()}
                onChange={({ pressed: v }) => pinned.set(v)}
                icon={<Icon name="sparkles" size={14} tone={pinned() ? "accent" : "muted"} />}
              />
              <ToggleGroup
                multiple
                variant="ghost"
                accessibilityLabel="Toolbar actions"
                value={toolbarIcons()}
                onChange={({ value: v }) => toolbarIcons.set(v)}
                items={[
                  {
                    value: "prompt",
                    accessibilityLabel: "Terminal",
                    icon: (
                      <Icon name="prompt" size={14} tone={toolbarIcons().includes("prompt") ? "accent" : "muted"} />
                    ),
                  },
                  {
                    value: "shield",
                    accessibilityLabel: "Encrypt",
                    icon: (
                      <Icon name="shield" size={14} tone={toolbarIcons().includes("shield") ? "accent" : "muted"} />
                    ),
                  },
                  {
                    value: "clock",
                    accessibilityLabel: "History",
                    icon: <Icon name="clock" size={14} tone={toolbarIcons().includes("clock") ? "accent" : "muted"} />,
                  },
                  {
                    value: "settings",
                    accessibilityLabel: "Options",
                    icon: (
                      <Icon name="settings" size={14} tone={toolbarIcons().includes("settings") ? "accent" : "muted"} />
                    ),
                  },
                ]}
              />
              <Toggle
                label="Pinned"
                pressed={pinned()}
                onChange={({ pressed: v }) => pinned.set(v)}
                icon={<Icon name="sparkles" size={14} tone={pinned() ? "accent" : "muted"} />}
              />
              <ToggleGroup
                testID="demo-toggle-group"
                multiple
                variant="outline"
                value={toggleStyles()}
                onChange={({ value: v }) => toggleStyles.set(v)}
                items={[
                  { value: "tls", label: "TLS" },
                  { value: "gzip", label: "Gzip" },
                  { value: "keepalive", label: "Keepalive" },
                ]}
              />
            </View>

            <Separator />

            <View class="flex-row flex-wrap items-center gap-5">
              <Text role="caption" tone="muted">
                LINK LOOKS
              </Text>
              <Link label="Default accent" />
              <Link label="External docs" external />
              <Link label="Muted footer" variant="muted" />
              <Link label="Disabled" disabled />
            </View>
          </View>
        </Card>

        {/* 03 · TABS & SEGMENTED CONTROL */}
        <Card class="p-(--space-container)">
          <View class="gap-3">
            <Text role="title" headingLevel={2}>
              03 · Tabs (Default · Line · Pill) & SegmentedControl
            </Text>

            <View class="gap-2.5">
              <View class="flex-row flex-wrap items-center gap-3">
                <Text role="caption" tone="muted">
                  DEFAULT
                </Text>
                <Tabs
                  testID="demo-tabs"
                  accessibilityLabel="Theme default tabs"
                  items={[
                    { value: "overview", label: "Overview", icon: <Icon name="sparkles" size={14} tone="muted" /> },
                    { value: "controls", label: "Controls", icon: <Icon name="settings" size={14} tone="muted" /> },
                    { value: "tokens", label: "Tokens", icon: <Icon name="shield" size={14} tone="muted" /> },
                  ]}
                  value={tabTheme()}
                  onChange={({ value: v }) => tabTheme.set(v)}
                />
              </View>

              <View class="flex-row flex-wrap items-start gap-6">
                <View class="gap-1">
                  <Text role="caption" tone="muted">
                    LINE
                  </Text>
                  <Tabs
                    variant="line"
                    items={[
                      { value: "a", label: "General" },
                      { value: "b", label: "Security" },
                      { value: "c", label: "Keys" },
                    ]}
                    value={tabLine()}
                    onChange={({ value: v }) => tabLine.set(v)}
                  />
                </View>
                <View class="gap-1">
                  <Text role="caption" tone="muted">
                    PILL
                  </Text>
                  <Tabs
                    variant="pill"
                    items={[
                      { value: "a", label: "General" },
                      { value: "b", label: "Security" },
                      { value: "c", label: "Keys" },
                    ]}
                    value={tabPill()}
                    onChange={({ value: v }) => tabPill.set(v)}
                  />
                </View>
                <View class="gap-1">
                  <Text role="caption" tone="muted">
                    VERTICAL
                  </Text>
                  <Tabs
                    orientation="vertical"
                    variant="line"
                    items={[
                      { value: "net", label: "Network" },
                      { value: "keys", label: "SSH Keys" },
                      { value: "logs", label: "Audit Logs" },
                    ]}
                    value={tabVert()}
                    onChange={({ value: v }) => tabVert.set(v)}
                  />
                </View>
              </View>

              <Separator />

              <View class="gap-2.5">
                <Text role="caption" tone="muted">
                  SEGMENTED CONTROL (GLIDING PLATE · TEXT · ICONS)
                </Text>
                <View class="flex-row flex-wrap items-center gap-4">
                  <SegmentedControl
                    items={[
                      { value: "auto", label: "Auto" },
                      { value: "fast", label: "Fast" },
                      { value: "safe", label: "Safe" },
                    ]}
                    value={segDefault()}
                    onChange={({ value: v }) => segDefault.set(v)}
                  />
                  <SegmentedControl
                    items={[
                      {
                        value: "desktop",
                        label: "Desktop",
                        symbol: "desktopcomputer",
                        icon: <Icon name="monitor" size={14} tone={segIcons() === "desktop" ? "neutral" : "muted"} />,
                      },
                      {
                        value: "mobile",
                        label: "Mobile",
                        symbol: "iphone",
                        icon: <Icon name="smartphone" size={14} tone={segIcons() === "mobile" ? "neutral" : "muted"} />,
                      },
                    ]}
                    value={segIcons()}
                    onChange={({ value: v }) => segIcons.set(v)}
                  />
                  <SegmentedControl
                    items={[
                      {
                        value: "desktop",
                        accessibilityLabel: "Light",
                        symbol: "sun.max",
                        icon: <Icon name="sun" size={14} tone={segIcons() === "desktop" ? "accent" : "muted"} />,
                      },
                      {
                        value: "mobile",
                        accessibilityLabel: "Dark",
                        symbol: "moon",
                        icon: <Icon name="moon" size={14} tone={segIcons() === "mobile" ? "accent" : "muted"} />,
                      },
                    ]}
                    value={segIcons()}
                    onChange={({ value: v }) => segIcons.set(v)}
                  />
                </View>
              </View>
            </View>
          </View>
        </Card>
      </View>
    </View>
  );
}
