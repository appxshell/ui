// Overlays: Tooltip, Popover, Menu, ContextMenu, Dialog, Sheet and Toast.

import { signal, View } from "nsh";
import {
  Button,
  Card,
  ContextMenu,
  Dialog,
  Field,
  FieldLabel,
  Icon,
  Input,
  ListGroup,
  ListRow,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  Popover,
  Progress,
  Sheet,
  Submenu,
  Text,
  toast,
  TooltipTrigger,
} from "xshell-ui";

import { Scene } from "./Scene";
import { Part, Row, Section } from "./Section";

type Side = "bottom" | "top" | "left" | "right";

function Popups() {
  const reconnects = signal(true);
  const transport = signal<"direct" | "relay">("direct");
  return (
    <Row>
      <TooltipTrigger label="Copy SSH command" shortcut="⌘C">
        <Button label="Tooltip" />
      </TooltipTrigger>
      <Popover title="Tunnel" description="Direct · 12 ms" trigger={<Button label="Popover" />}>
        <Progress label="Encryption" tone="success" value={100} valueVisible />
      </Popover>
      <Menu trigger={<Button label="Menu" />}>
        <MenuLabel label="Session" />
        <MenuItem label="New terminal" shortcut="⌘T" icon={<Icon name="prompt" size={14} tone="muted" />} />
        <MenuItem
          label="Reconnect by itself"
          checked={reconnects()}
          onSelect={() => reconnects.update((value) => !value)}
        />
        <Submenu label="Transport" icon={<Icon name="shield" size={14} tone="muted" />}>
          <MenuItem
            label="Direct"
            role="menuitemradio"
            checked={transport() === "direct"}
            onSelect={() => transport.set("direct")}
          />
          <MenuItem
            label="Relay"
            role="menuitemradio"
            checked={transport() === "relay"}
            onSelect={() => transport.set("relay")}
          />
        </Submenu>
        <MenuSeparator />
        <MenuItem label="Disconnect" destructive icon={<Icon name="x" size={14} tone="destructive" />} />
      </Menu>
      <ContextMenu
        trigger={
          <View class="border-border bg-card rounded-(--radius) border-(length:--stroke-hairline) px-3 py-1.5">
            <Text role="detail" tone="muted">
              ContextMenu: right-click or long-press
            </Text>
          </View>
        }
      >
        <MenuItem label="Copy fingerprint" shortcut="⌘C" />
        <MenuItem label="Reconnect" />
        <MenuSeparator />
        <MenuItem label="Revoke trust" destructive />
      </ContextMenu>
    </Row>
  );
}

function Dialogs() {
  const trusting = signal(false);
  const revoking = signal(false);
  return (
    <>
      <Button testID="open-dialog" label="Dialog" onPress={() => trusting.set(true)} />
      <Button label="Alert dialog" onPress={() => revoking.set(true)} />
      <Dialog
        open={trusting()}
        onOpenChange={({ open }) => trusting.set(open)}
        title="Trust this host?"
        description="Check the fingerprint before you save it."
        footer={
          <>
            <Button label="Cancel" onPress={() => trusting.set(false)} />
            <Button variant="primary" label="Trust" onPress={() => trusting.set(false)} />
          </>
        }
      >
        <Field>
          <FieldLabel>Fingerprint</FieldLabel>
          <Input readOnly defaultValue="ed25519:7f3a:c201:981e:9c10" />
        </Field>
      </Dialog>
      <Dialog
        role="alertdialog"
        style={{ maxWidth: 360 }}
        open={revoking()}
        onOpenChange={({ open }) => revoking.set(open)}
        title="Revoke this device?"
        description="Its open sessions end at once."
        footer={
          <>
            <Button label="Keep" onPress={() => revoking.set(false)} />
            <Button variant="destructive" label="Revoke" onPress={() => revoking.set(false)} />
          </>
        }
      />
    </>
  );
}

function Sheets() {
  const side = signal<Side>("right");
  const open = signal(false);
  return (
    <>
      <Each of={["left", "right", "top", "bottom"] as const} key={(name) => name}>
        {(name) => (
          <Button
            label={["Sheet,", name()].join(" ")}
            onPress={() => {
              side.set(name());
              open.set(true);
            }}
          />
        )}
      </Each>
      <Sheet
        side={side()}
        open={open()}
        onOpenChange={(event) => open.set(event.open)}
        title="Session"
        description="How this session is connected"
        footer={<Button variant="primary" label="Done" onPress={() => open.set(false)} />}
      >
        <Card>
          <ListGroup>
            <ListRow title="Cipher" subtitle="ChaCha20-Poly1305 · X25519" />
            <ListRow title="Keepalive" subtitle="15 seconds" />
          </ListGroup>
        </Card>
      </Sheet>
    </>
  );
}

export function OverlaysSection() {
  return (
    <Section title="Overlays: Tooltip · Popover · Menu · Dialog · Sheet · Toast">
      <Part title="Beside what opens them" detail="On a picture, to see how much of it the panel lets through.">
        <Scene ground="meadow" class="min-h-32 justify-center">
          <Popups />
        </Scene>
      </Part>
      <Part title="Over the window">
        <Row>
          <Dialogs />
          <Sheets />
          <Button
            label="Toast"
            onPress={() =>
              toast.success("Tunnel synchronized", "All 4 keys verified.", { label: "View", onPress: () => {} })
            }
          />
          <Button label="Toast, error" onPress={() => toast.error("Relay unreachable", "Trying another one…")} />
        </Row>
      </Part>
    </Section>
  );
}
