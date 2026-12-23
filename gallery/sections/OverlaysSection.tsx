// Gallery Section 08: Overlays trigger card (Tooltip, Popover, Menu, ContextMenu, Dialog, Sheet, Toast)
// plus the mounted Dialog / AlertDialog / Sheet overlay roots.

import { signal, View } from "nsh";
import {
  Badge,
  Button,
  ContextMenu,
  Dialog,
  Field,
  Icon,
  ListRow,
  Menu,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  Popover,
  Progress,
  Separator,
  Sheet,
  Submenu,
  Surface,
  Text,
  TextField,
  toast,
  TooltipTrigger,
} from "xshell-ui";

export type OverlayControllers = {
  openDialog: () => void;
  openAlert: () => void;
  openSheet: (side: "bottom" | "top" | "left" | "right") => void;
};

export function OverlaysSection(props: {
  transport: "direct" | "relay" | "tor";
  onTransportChange: (v: "direct" | "relay" | "tor") => void;
  controllers: OverlayControllers;
}) {
  const menuAutoReconnect = signal(true);
  const lastMenuCmd = signal("None");

  return (
    <Surface layer="content" class="p-(--space-container)">
      <View class="gap-3">
        <View class="w-full min-w-0 flex-row flex-wrap items-center justify-between gap-2">
          <View class="min-w-0 flex-1">
            <Text role="title" headingLevel={2}>
              08 · Overlays: Tooltip · Popover · Menu · Dialog · Sheet · Toast
            </Text>
          </View>
          <Badge tone="accent" label="6 / 6 Overlays" />
        </View>

        <View class="flex-row flex-wrap items-center gap-2.5">
          <TooltipTrigger label="Copy SSH command" shortcut="⌘C">
            <Button variant="outline" label="Hover for Tooltip" />
          </TooltipTrigger>

          <Popover
            title="Tunnel diagnostics"
            description="Direct WireGuard handshake · 12 ms RTT"
            trigger={<Button variant="secondary" label="Open Popover" />}
          >
            <View class="gap-2">
              <Progress label="Encryption" tone="success" value={100} valueVisible />
              <Text role="detail" tone="muted">
                Press Escape or outside to close.
              </Text>
            </View>
          </Popover>

          <Menu trigger={<Button variant="secondary" label={`Menu (${lastMenuCmd()})`} />}>
            <MenuLabel label="Session commands" />
            <MenuItem
              label="New terminal"
              shortcut="⌘T"
              icon={<Icon name="prompt" size={14} tone="muted" />}
              onSelect={() => lastMenuCmd.set("New terminal")}
            />
            <MenuItem
              label="Auto-reconnect"
              checked={menuAutoReconnect()}
              onSelect={() => menuAutoReconnect.update((v) => !v)}
            />
            <Submenu label="Switch transport" icon={<Icon name="shield" size={14} tone="muted" />}>
              <MenuItem
                label="Direct P2P"
                role="menuitemradio"
                checked={props.transport === "direct"}
                onSelect={() => props.onTransportChange("direct")}
              />
              <MenuItem
                label="Encrypted Relay"
                role="menuitemradio"
                checked={props.transport === "relay"}
                onSelect={() => props.onTransportChange("relay")}
              />
            </Submenu>
            <MenuSeparator />
            <MenuItem
              label="Disconnect session"
              destructive
              icon={<Icon name="x" size={14} tone="destructive" />}
              onSelect={() => lastMenuCmd.set("Disconnected")}
            />
          </Menu>

          <ContextMenu
            trigger={
              <View class="border-border bg-muted rounded-(--radius-control) border-(length:--stroke-hairline) px-3 py-1.5">
                <Text role="detail" tone="muted">
                  Right-click / Long-press ContextMenu
                </Text>
              </View>
            }
          >
            <MenuItem label="Copy fingerprint" shortcut="⌘C" onSelect={() => toast.info("Fingerprint copied")} />
            <MenuItem label="Reconnect peer" onSelect={() => toast.success("Peer reconnected")} />
            <MenuSeparator />
            <MenuItem label="Revoke trust" destructive onSelect={() => props.controllers.openAlert()} />
          </ContextMenu>
        </View>

        <Separator />

        <View class="flex-row flex-wrap items-center gap-2.5">
          <Button variant="primary" label="Open Dialog" onPress={() => props.controllers.openDialog()} />
          <Button variant="destructive" label="Alert Dialog" onPress={() => props.controllers.openAlert()} />
          <Button variant="outline" label="Left Sheet" onPress={() => props.controllers.openSheet("left")} />
          <Button variant="outline" label="Right Sheet" onPress={() => props.controllers.openSheet("right")} />
          <Button variant="outline" label="Top Sheet" onPress={() => props.controllers.openSheet("top")} />
          <Button variant="outline" label="Bottom Sheet" onPress={() => props.controllers.openSheet("bottom")} />
          <Button
            variant="secondary"
            label="Toast: Success"
            onPress={() =>
              toast.success("Tunnel synchronized", "All 4 peer keys verified.", {
                label: "View",
                onPress: () => props.controllers.openDialog(),
              })
            }
          />
          <Button
            variant="outline"
            label="Toast: Error"
            onPress={() => toast.error("Relay unreachable", "Retrying via fallback endpoint…")}
          />
        </View>
      </View>
    </Surface>
  );
}

export function GalleryModals(props: {
  dialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
  alertOpen: boolean;
  onAlertOpenChange: (open: boolean) => void;
  sheetOpen: boolean;
  sheetSide: "bottom" | "top" | "left" | "right";
  onSheetOpenChange: (open: boolean) => void;
}) {
  return (
    <>
      <Dialog
        open={props.dialogOpen}
        onOpenChange={({ open: v }) => props.onDialogOpenChange(v)}
        title="Trust new remote host"
        description="Verify the Ed25519 fingerprint before saving to known hosts."
        footer={
          <>
            <Button label="Cancel" onPress={() => props.onDialogOpenChange(false)} />
            <Button
              variant="primary"
              label="Trust & Connect"
              onPress={() => {
                props.onDialogOpenChange(false);
                toast.success("Host trusted", "Saved ed25519:7f3a…9c10");
              }}
            />
          </>
        }
      >
        <Field label="Host fingerprint">
          <TextField readOnly defaultValue="ed25519:7f3a:c201:981e:9c10" />
        </Field>
      </Dialog>

      <Dialog
        role="alertdialog"
        style={{ maxWidth: 360 }}
        open={props.alertOpen}
        onOpenChange={({ open: v }) => props.onAlertOpenChange(v)}
        title="Revoke peer credentials?"
        description="Active sessions on this device will be terminated immediately."
        footer={
          <>
            <Button label="Keep" onPress={() => props.onAlertOpenChange(false)} />
            <Button
              variant="destructive"
              label="Revoke"
              onPress={() => {
                props.onAlertOpenChange(false);
                toast.warning("Credentials revoked", "Peer must re-authenticate.");
              }}
            />
          </>
        }
      />

      <Sheet
        side={props.sheetSide}
        open={props.sheetOpen}
        onOpenChange={({ open: v }) => props.onSheetOpenChange(v)}
        title="Session inspector"
        description="Live transport telemetry and cipher negotiation"
        footer={<Button variant="primary" label="Done" onPress={() => props.onSheetOpenChange(false)} />}
      >
        <View class="gap-3">
          <Progress label="Tunnel health" tone="success" value={96} valueVisible />
          <ListRow
            class="border-border bg-card border-(length:--stroke-hairline)"
            title="Cipher suite"
            subtitle="ChaCha20-Poly1305 · X25519"
          />
          <ListRow class="bg-muted" title="Keepalive interval" subtitle="15 seconds · Direct P2P" />
        </View>
      </Sheet>
    </>
  );
}
