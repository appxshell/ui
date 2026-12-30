// Overlays: Tooltip, Popover, Menu, ContextMenu, Dialog, AlertDialog, Sheet and Toast.

import { signal, View } from "nsh";
import { t } from "nsh/i18n";
import {
  AlertDialog,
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

const SIDES = [
  { side: "left", label: "sheetLeft" },
  { side: "right", label: "sheetRight" },
  { side: "top", label: "sheetTop" },
  { side: "bottom", label: "sheetBottom" },
] as const;

function Popups() {
  const reconnects = signal(true);
  const transport = signal<"direct" | "relay">("direct");
  return (
    <Row>
      <TooltipTrigger label={t("copySSHCommand")} shortcut="mod+c">
        <Button label="Tooltip" />
      </TooltipTrigger>
      <Popover title={t("tunnel")} description={t("tunnelDetail")} trigger={<Button label="Popover" />}>
        <Progress label={t("encryption")} tone="success" value={100} valueVisible />
      </Popover>
      <Menu trigger={<Button label="Menu" />}>
        <MenuLabel label={t("session")} />
        <MenuItem label={t("newTerminal")} shortcut="mod+t" icon={<Icon name="prompt" size={14} tone="muted" />} />
        <MenuItem
          label={t("reconnectByItself")}
          checked={reconnects()}
          onSelect={() => reconnects.update((value) => !value)}
        />
        <Submenu label={t("transport")} icon={<Icon name="shield" size={14} tone="muted" />}>
          <MenuItem
            label={t("direct")}
            role="menuitemradio"
            checked={transport() === "direct"}
            onSelect={() => transport.set("direct")}
          />
          <MenuItem
            label={t("relay")}
            role="menuitemradio"
            checked={transport() === "relay"}
            onSelect={() => transport.set("relay")}
          />
        </Submenu>
        <MenuSeparator />
        <MenuItem label={t("disconnect")} destructive icon={<Icon name="x" size={14} tone="destructive" />} />
      </Menu>
      <ContextMenu
        header="tokyo-relay"
        trigger={
          <View class="border-border bg-card rounded-(--radius) border-(length:--stroke-hairline) px-3 py-1.5">
            <Text role="detail" tone="muted">
              {t("contextMenuHint")}
            </Text>
          </View>
        }
      >
        <MenuItem label={t("copyFingerprint")} shortcut="mod+c" />
        <MenuItem label={t("reconnect")} />
        <MenuSeparator />
        <MenuItem label={t("revokeTrust")} destructive />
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
        title={t("trustThisHost")}
        description={t("trustDetail")}
        footer={
          <>
            <Button label={t("cancel")} onPress={() => trusting.set(false)} />
            <Button variant="primary" label={t("trust")} onPress={() => trusting.set(false)} />
          </>
        }
      >
        <Field>
          <FieldLabel>{t("fingerprint")}</FieldLabel>
          <Input readOnly defaultValue="ed25519:7f3a:c201:981e:9c10" />
        </Field>
      </Dialog>
      <AlertDialog
        open={revoking()}
        onOpenChange={({ open }) => revoking.set(open)}
        title={t("revokeThisDevice")}
        description={t("revokeDetail")}
        confirmLabel={t("revoke")}
        destructive
      />
    </>
  );
}

function Sheets() {
  const side = signal<(typeof SIDES)[number]["side"]>("right");
  const open = signal(false);
  return (
    <>
      <Each of={SIDES} key={(item) => item.side}>
        {(item) => (
          <Button
            label={t(item().label)}
            onPress={() => {
              side.set(item().side);
              open.set(true);
            }}
          />
        )}
      </Each>
      <Sheet
        side={side()}
        open={open()}
        onOpenChange={(event) => open.set(event.open)}
        title={t("session")}
        description={t("sessionDetail")}
        footer={<Button variant="primary" label={t("done")} onPress={() => open.set(false)} />}
      >
        <Card>
          <ListGroup>
            <ListRow title={t("cipher")} subtitle="ChaCha20-Poly1305 · X25519" />
            <ListRow title="Keepalive" subtitle={t("fifteenSeconds")} />
          </ListGroup>
        </Card>
      </Sheet>
    </>
  );
}

export function OverlaysSection() {
  return (
    <Section title={t("sectionOverlays")}>
      <Part title={t("besideOpener")} detail={t("besideOpenerDetail")}>
        <Scene ground="meadow" class="min-h-32 justify-center">
          <Popups />
        </Scene>
      </Part>
      <Part title={t("overTheWindow")}>
        <Row>
          <Dialogs />
          <Sheets />
          <Button
            label="Toast"
            onPress={() =>
              toast.success(t("tunnelSynchronized"), t("keysVerified"), { label: t("viewAction"), onPress: () => {} })
            }
          />
          <Button label={t("toastError")} onPress={() => toast.error(t("relayUnreachable"), t("tryingAnother"))} />
        </Row>
      </Part>
    </Section>
  );
}
