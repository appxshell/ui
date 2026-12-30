// Recipe: a form that fills a page, with its button in a bar that stays over the keyboard. Copy it and put the app's own
// fields in.

import { type InputRef, keyboardFrame, safeAreaInsets, Scroll, signal, View } from "nsh";
import { t } from "nsh/i18n";
import { Button, Field, FieldDescription, FieldError, FieldLabel, Input, Panel, Switch } from "xshell-ui";

export type HostDraft = { name: string; address: string; compress: boolean };

const isName = (name: string) => name.trim() !== "";
const isAddress = (address: string) => /^\S+$/.test(address);

export function FormPage(props: { onSave: (draft: HostDraft) => void; testID?: string }) {
  const insets = safeAreaInsets();
  const name = signal("");
  const address = signal("");
  const compress = signal(true);
  /** Which fields are wrong: set when the user leaves it or saves, cleared as soon as it is right. */
  const wrong = signal({ name: false, address: false });
  let nameInput: InputRef | undefined;
  let addressInput: InputRef | undefined;

  const checkName = () => wrong.set({ ...wrong(), name: !isName(name()) });
  const checkAddress = () => wrong.set({ ...wrong(), address: !isAddress(address()) });

  const save = () => {
    checkName();
    checkAddress();
    if (wrong().name) nameInput?.focus();
    else if (wrong().address) addressInput?.focus();
    else props.onSave({ name: name().trim(), address: address(), compress: compress() });
  };

  return (
    <View testID={props.testID} class="bg-background flex-1" style={{ paddingBottom: "env(keyboard-inset-height)" }}>
      {/* "handled": the first press on a control counts while the keyboard is up. NSH scrolls the focused field into view */}
      <Scroll class="flex-1" keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
        <View class="gap-5 p-4">
          <Field required>
            <FieldLabel>{t("name")}</FieldLabel>
            <Input
              testID="form-name"
              inputRef={(el) => (nameInput = el)}
              value={name()}
              returnKeyType="next"
              onChange={({ value }) => {
                name.set(value);
                if (wrong().name) checkName();
              }}
              onBlur={checkName}
              onSubmit={() => addressInput?.focus()}
            />
            <FieldError testID="form-name-error">{wrong().name ? t("enterAName") : ""}</FieldError>
          </Field>
          <Field required>
            <FieldLabel>{t("address")}</FieldLabel>
            <Input
              testID="form-address"
              inputRef={(el) => (addressInput = el)}
              value={address()}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onChange={({ value }) => {
                address.set(value);
                if (wrong().address) checkAddress();
              }}
              onBlur={checkAddress}
              onSubmit={save}
            />
            <FieldDescription>{t("addressDetail")}</FieldDescription>
            <FieldError testID="form-address-error">{wrong().address ? t("enterAnAddress") : ""}</FieldError>
          </Field>
          <Field orientation="horizontal">
            <FieldLabel class="flex-1">{t("compressTraffic")}</FieldLabel>
            <Switch testID="form-compress" checked={compress()} onChange={({ checked }) => compress.set(checked)} />
          </Field>
        </View>
      </Scroll>
      <Panel edge="bottom">
        <View
          class="px-4 pt-3"
          // Clear of the home indicator, unless the keyboard covers it
          style={{ paddingBottom: 12 + (keyboardFrame().height > 0 ? 0 : insets().bottom) }}
        >
          <Button variant="primary" testID="form-save" label={t("save")} onPress={save} />
        </View>
      </Panel>
    </View>
  );
}
