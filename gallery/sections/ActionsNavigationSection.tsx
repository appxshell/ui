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
  TabsList,
  TabsPanel,
  TabsTab,
  Text,
  Toggle,
  ToggleGroup,
} from "xshell-ui";

import { Scene } from "./Scene";

/** The buttons as they stand on a picture. */
function PictureButtons() {
  return (
    <View class="relative flex-row flex-wrap items-center gap-2">
      <Button testID="button-on-picture" label="Neutral" />
      <Button label="Save" variant="primary" icon={<Icon name="check" size={14} />} />
      <Button label="Delete" variant="destructive" />
      <Button label="Disabled" variant="primary" disabled />
      <IconButton variant="secondary" accessibilityLabel="Sparkles" icon={<Icon name="sparkles" size={14} />} />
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

  const tabText = signal<"general" | "security" | "keys">("general");
  const tabIcons = signal<"overview" | "controls" | "tokens">("overview");
  const tabVert = signal<"net" | "keys" | "logs">("net");
  const tabFill = signal<"open" | "done">("open");
  const segText = signal<"auto" | "fast" | "safe">("auto");
  const segDevice = signal<"desktop" | "mobile">("desktop");
  const segIcons = signal<"light" | "dark">("light");

  const springSummary = () => {
    const snappy = springSpec("snappy");
    const smooth = springSpec("smooth");
    const bouncy = springSpec("bouncy");
    return `snappy ${snappy.stiffness}/${snappy.damping} · smooth ${smooth.stiffness}/${smooth.damping} · bouncy ${bouncy.stiffness}/${bouncy.damping}`;
  };

  return (
    <View class={props.narrow ? "gap-4" : "flex-row flex-wrap gap-4"}>
      <Scene picture="meadow" class={props.narrow ? "" : "self-start"}>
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
      </Scene>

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
                <Badge tone="warning" label="4 Variants" />
              </View>
            </View>

            <View class="flex-row flex-wrap items-center gap-2">
              <Button testID="demo-primary" label="Save" variant="primary" />
              <Button label="Secondary" variant="secondary" />
              <Button label="Ghost" variant="ghost" />
              <Button label="Delete" variant="destructive" />
              <Button label="Saving" busy />
              <Button
                testID="demo-async-btn"
                label="Async Sync"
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
                variant="ghost"
                accessibilityLabel="Sparkles"
                icon={<Icon name="sparkles" size={14} tone="accent" />}
              />
              <IconButton variant="destructive" accessibilityLabel="Close" icon={<Icon name="x" size={14} />} />
              <Button label="New" variant="primary" icon={<Icon name="plus" size={14} />} />
              <Button label="Settings" variant="secondary" icon={<Icon name="settings" />} />
            </View>

            <View class="gap-1.5">
              <Text role="caption" tone="muted">
                ON A PICTURE
              </Text>
              <Scene picture="sunset">
                <PictureButtons />
              </Scene>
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
                variant="soft"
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
              03 · Tabs & SegmentedControl
            </Text>

            <View class="gap-2.5">
              <View class="gap-0.5">
                <Text role="label">Tabs</Text>
                <Text role="caption" tone="muted">
                  Switches the content of a page. The theme decides how the chosen tab is marked.
                </Text>
              </View>
              <View class="flex-row flex-wrap items-start gap-6">
                <View class="gap-1">
                  <Text role="caption" tone="muted">
                    TEXT
                  </Text>
                  <Tabs value={tabText()} onChange={({ value: v }) => tabText.set(v)}>
                    <TabsList accessibilityLabel="Settings">
                      <TabsTab value="general" label="General" />
                      <TabsTab value="security" label="Security" />
                      <TabsTab value="keys" label="Keys" />
                    </TabsList>
                    <TabsPanel value="general">
                      <Text role="caption" tone="muted">
                        Name, language and startup.
                      </Text>
                    </TabsPanel>
                    <TabsPanel value="security">
                      <Text role="caption" tone="muted">
                        Passwords and sign-in.
                      </Text>
                    </TabsPanel>
                    <TabsPanel value="keys">
                      <Text role="caption" tone="muted">
                        Keys on this device.
                      </Text>
                    </TabsPanel>
                  </Tabs>
                </View>
                <View class="gap-1">
                  <Text role="caption" tone="muted">
                    ICON AND TEXT
                  </Text>
                  <Tabs value={tabIcons()} onChange={({ value: v }) => tabIcons.set(v)}>
                    <TabsList testID="demo-tabs" accessibilityLabel="Library">
                      <TabsTab
                        value="overview"
                        label="Overview"
                        icon={<Icon name="sparkles" size={14} tone="muted" />}
                      />
                      <TabsTab
                        value="controls"
                        label="Controls"
                        icon={<Icon name="settings" size={14} tone="muted" />}
                      />
                      <TabsTab value="tokens" label="Tokens" icon={<Icon name="shield" size={14} tone="muted" />} />
                    </TabsList>
                    <TabsPanel value="overview">
                      <Text role="caption" tone="muted">
                        What the library holds.
                      </Text>
                    </TabsPanel>
                    <TabsPanel value="controls">
                      <Text role="caption" tone="muted">
                        Buttons, fields and lists.
                      </Text>
                    </TabsPanel>
                    <TabsPanel value="tokens">
                      <Text role="caption" tone="muted">
                        Colors, spacing and type.
                      </Text>
                    </TabsPanel>
                  </Tabs>
                </View>
                <View class="gap-1">
                  <Text role="caption" tone="muted">
                    VERTICAL
                  </Text>
                  <Tabs orientation="vertical" value={tabVert()} onChange={({ value: v }) => tabVert.set(v)}>
                    <TabsList accessibilityLabel="Server">
                      <TabsTab value="net" label="Network" />
                      <TabsTab value="keys" label="SSH Keys" />
                      <TabsTab value="logs" label="Audit Logs" />
                    </TabsList>
                    <TabsPanel value="net">
                      <Text role="caption" tone="muted">
                        Address, port and proxy.
                      </Text>
                    </TabsPanel>
                    <TabsPanel value="keys">
                      <Text role="caption" tone="muted">
                        Keys on this device.
                      </Text>
                    </TabsPanel>
                    <TabsPanel value="logs">
                      <Text role="caption" tone="muted">
                        Who signed in, and when.
                      </Text>
                    </TabsPanel>
                  </Tabs>
                </View>
              </View>
              <View class="gap-1">
                <Text role="caption" tone="muted">
                  FILL
                </Text>
                <Tabs value={tabFill()} onChange={({ value: v }) => tabFill.set(v)}>
                  <TabsList fill accessibilityLabel="Tasks">
                    <TabsTab value="open" label="Open" />
                    <TabsTab value="done" label="Done" />
                  </TabsList>
                  <TabsPanel value="open">
                    <Text role="caption" tone="muted">
                      Tasks still to do.
                    </Text>
                  </TabsPanel>
                  <TabsPanel value="done">
                    <Text role="caption" tone="muted">
                      Tasks you finished.
                    </Text>
                  </TabsPanel>
                </Tabs>
              </View>
            </View>

            <Separator />

            <View class="gap-2.5">
              <View class="gap-0.5">
                <Text role="label">SegmentedControl</Text>
                <Text role="caption" tone="muted">
                  Picks one of a few options: a plate sliding in a track, in every theme.
                </Text>
              </View>
              <View class="flex-row flex-wrap items-start gap-6">
                <View class="gap-1">
                  <Text role="caption" tone="muted">
                    TEXT
                  </Text>
                  <SegmentedControl
                    accessibilityLabel="Mode"
                    items={[
                      { value: "auto", label: "Auto" },
                      { value: "fast", label: "Fast" },
                      { value: "safe", label: "Safe" },
                    ]}
                    value={segText()}
                    onChange={({ value: v }) => segText.set(v)}
                  />
                </View>
                <View class="gap-1">
                  <Text role="caption" tone="muted">
                    ICON AND TEXT
                  </Text>
                  <SegmentedControl
                    accessibilityLabel="Device"
                    items={[
                      {
                        value: "desktop",
                        label: "Desktop",
                        symbol: "desktopcomputer",
                        icon: () => <Icon name="monitor" size={14} />,
                      },
                      {
                        value: "mobile",
                        label: "Mobile",
                        symbol: "iphone",
                        icon: () => <Icon name="smartphone" size={14} />,
                      },
                    ]}
                    value={segDevice()}
                    onChange={({ value: v }) => segDevice.set(v)}
                  />
                </View>
                <View class="gap-1">
                  <Text role="caption" tone="muted">
                    ICON
                  </Text>
                  <SegmentedControl
                    accessibilityLabel="Appearance"
                    items={[
                      {
                        value: "light",
                        accessibilityLabel: "Light",
                        symbol: "sun.max",
                        icon: () => <Icon name="sun" size={14} />,
                      },
                      {
                        value: "dark",
                        accessibilityLabel: "Dark",
                        symbol: "moon",
                        icon: () => <Icon name="moon" size={14} />,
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
