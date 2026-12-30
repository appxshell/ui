// Actions: Button, IconButton, Toggle, ToggleGroup, Toolbar and Link.

import { signal } from "nsh";
import {
  Button,
  Icon,
  IconButton,
  Link,
  Panel,
  Toggle,
  ToggleGroup,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from "xshell-ui";

import { Part, Row, Section } from "./Section";

export function ActionsSection() {
  const pinned = signal(true);
  const shield = signal(true);
  const wrap = signal(true);
  const minimap = signal(false);
  const tools = signal<string[]>(["prompt", "shield"]);
  const encodings = signal<string[]>(["tls", "gzip"]);
  return (
    <Section title="Actions: Button · Toggle · Toolbar · Link">
      <Part title="Button">
        <Row>
          <Button testID="demo-primary" label="Save" variant="primary" />
          <Button label="Secondary" />
          <Button label="Ghost" variant="ghost" />
          <Button label="Delete" variant="destructive" />
          <Button label="New" variant="primary" icon={<Icon name="plus" size={14} />} />
          <Button label="Settings" icon={<Icon name="settings" size={14} />} />
          <Button label="Saving" busy />
          <Button
            testID="demo-async-btn"
            label="Busy while it runs"
            onPress={() => new Promise((resolve) => setTimeout(resolve, 1200))}
          />
          <Button label="Disabled" disabled />
        </Row>
      </Part>
      <Part title="IconButton">
        <Row>
          <IconButton variant="primary" accessibilityLabel="Add" icon={<Icon name="plus" size={14} />} />
          <IconButton variant="secondary" accessibilityLabel="Search" icon={<Icon name="search" size={14} />} />
          <IconButton variant="ghost" accessibilityLabel="Sparkles" icon={<Icon name="sparkles" size={14} />} />
          <IconButton variant="destructive" accessibilityLabel="Close" icon={<Icon name="x" size={14} />} />
        </Row>
      </Part>
      <Part title="Toggle" detail="Soft, ghost, and a group of each.">
        <Row>
          <Toggle
            label="Pinned"
            pressed={pinned()}
            onChange={({ pressed }) => pinned.set(pressed)}
            icon={() => <Icon name="sparkles" size={14} />}
          />
          <Toggle
            variant="ghost"
            accessibilityLabel="Shield"
            pressed={shield()}
            onChange={({ pressed }) => shield.set(pressed)}
            icon={() => <Icon name="shield" size={14} />}
          />
          <ToggleGroup
            multiple
            accessibilityLabel="Tools"
            value={tools()}
            onChange={({ value }) => tools.set(value)}
            items={[
              { value: "prompt", accessibilityLabel: "Terminal", icon: () => <Icon name="prompt" size={14} /> },
              { value: "shield", accessibilityLabel: "Encrypt", icon: () => <Icon name="shield" size={14} /> },
              { value: "clock", accessibilityLabel: "History", icon: () => <Icon name="clock" size={14} /> },
            ]}
          />
          <ToggleGroup
            testID="demo-toggle-group"
            multiple
            variant="soft"
            accessibilityLabel="Encodings"
            value={encodings()}
            onChange={({ value }) => encodings.set(value)}
            items={[
              { value: "tls", label: "TLS" },
              { value: "gzip", label: "Gzip" },
              { value: "keepalive", label: "Keepalive" },
            ]}
          />
        </Row>
      </Part>
      <Part title="Toolbar" detail="One stop of the Tab key; the arrow keys move inside it.">
        <Panel class="self-start p-(--space-popup)">
          <Toolbar testID="demo-toolbar" accessibilityLabel="Editor">
            <ToolbarGroup accessibilityLabel="View">
              <Toggle variant="ghost" label="Wrap" pressed={wrap()} onChange={({ pressed }) => wrap.set(pressed)} />
              <Toggle
                variant="ghost"
                label="Minimap"
                pressed={minimap()}
                onChange={({ pressed }) => minimap.set(pressed)}
              />
            </ToolbarGroup>
            <ToolbarSeparator />
            <IconButton variant="ghost" accessibilityLabel="Find" icon={<Icon name="search" size={14} />} />
            <IconButton variant="ghost" accessibilityLabel="Settings" icon={<Icon name="settings" size={14} />} />
          </Toolbar>
        </Panel>
      </Part>
      <Part title="Link">
        <Row>
          <Link label="Default" />
          <Link label="External docs" external />
          <Link label="Muted" variant="muted" />
          <Link label="Disabled" disabled />
        </Row>
      </Part>
    </Section>
  );
}
