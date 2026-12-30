// Actions: Button, IconButton, Toggle, ToggleGroup, Toolbar and Link.

import { signal } from "nsh";
import { t } from "nsh/i18n";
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
    <Section title={t("sectionActions")}>
      <Part title="Button">
        <Row>
          <Button testID="demo-primary" label={t("save")} variant="primary" />
          <Button label={t("secondary")} />
          <Button label={t("ghostButton")} variant="ghost" />
          <Button label={t("delete")} variant="destructive" />
          <Button label={t("new")} variant="primary" icon={<Icon name="plus" size={14} />} />
          <Button label={t("settings")} icon={<Icon name="settings" size={14} />} />
          <Button label={t("saving")} busy />
          <Button
            testID="demo-async-btn"
            label={t("busyWhileItRuns")}
            onPress={() => new Promise((resolve) => setTimeout(resolve, 1200))}
          />
          <Button label={t("disabled")} disabled />
        </Row>
      </Part>
      <Part title="IconButton">
        <Row>
          <IconButton variant="primary" accessibilityLabel={t("add")} icon={<Icon name="plus" size={14} />} />
          <IconButton variant="secondary" accessibilityLabel={t("search")} icon={<Icon name="search" size={14} />} />
          <IconButton variant="ghost" accessibilityLabel={t("sparkles")} icon={<Icon name="sparkles" size={14} />} />
          <IconButton variant="destructive" accessibilityLabel={t("close")} icon={<Icon name="x" size={14} />} />
        </Row>
      </Part>
      <Part title="Toggle" detail={t("toggleDetail")}>
        <Row>
          <Toggle
            label={t("pinned")}
            pressed={pinned()}
            onChange={({ pressed }) => pinned.set(pressed)}
            icon={() => <Icon name="sparkles" size={14} />}
          />
          <Toggle
            variant="ghost"
            accessibilityLabel={t("shield")}
            pressed={shield()}
            onChange={({ pressed }) => shield.set(pressed)}
            icon={() => <Icon name="shield" size={14} />}
          />
          <ToggleGroup
            multiple
            accessibilityLabel={t("tools")}
            value={tools()}
            onChange={({ value }) => tools.set(value)}
            items={[
              { value: "prompt", accessibilityLabel: t("terminal"), icon: () => <Icon name="prompt" size={14} /> },
              { value: "shield", accessibilityLabel: t("encrypt"), icon: () => <Icon name="shield" size={14} /> },
              { value: "clock", accessibilityLabel: t("history"), icon: () => <Icon name="clock" size={14} /> },
            ]}
          />
          <ToggleGroup
            testID="demo-toggle-group"
            multiple
            variant="outline"
            accessibilityLabel={t("encodings")}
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
      <Part title="Toolbar" detail={t("toolbarDetail")}>
        <Panel class="self-start">
          <Toolbar testID="demo-toolbar" accessibilityLabel={t("editor")}>
            <ToolbarGroup accessibilityLabel={t("view")}>
              <Toggle label={t("wrap")} pressed={wrap()} onChange={({ pressed }) => wrap.set(pressed)} />
              <Toggle label={t("minimap")} pressed={minimap()} onChange={({ pressed }) => minimap.set(pressed)} />
            </ToolbarGroup>
            <ToolbarSeparator />
            <IconButton accessibilityLabel={t("find")} icon={<Icon name="search" size={14} />} />
            <IconButton accessibilityLabel={t("settings")} icon={<Icon name="settings" size={14} />} />
          </Toolbar>
        </Panel>
      </Part>
      <Part title="Link">
        <Row>
          <Link label={t("default")} />
          <Link label={t("externalDocs")} external />
          <Link label={t("mutedLink")} variant="muted" />
          <Link label={t("disabled")} disabled />
        </Row>
      </Part>
    </Section>
  );
}
