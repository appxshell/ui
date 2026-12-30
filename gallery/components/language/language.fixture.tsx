// The language of the app: built-in words, words the app adds, the preference, and the reading direction.

import { locale, mount, signal, Text, View } from "nsh";
import { Window } from "nsh/desktop";
import { addTranslations, setLocale, t } from "nsh/i18n";
import {
  applyPreferences,
  Button,
  DateTimeInput,
  Icon,
  Input,
  Kbd,
  Progress,
  SegmentedControl,
  Switch,
} from "xshell-ui";

declare module "nsh/i18n" {
  interface Translations {
    "language.name": object;
  }
}

function Fixture() {
  applyPreferences({ theme: "shellui" });
  addTranslations({ en: { "language.name": "English" }, zh: { "language.name": "中文" } });
  const side = signal("first");
  return (
    <View class="bg-background flex-1 gap-3 p-4">
      <Input testID="search" accessibilityLabel="Hosts" defaultValue="tokyo" clearable />
      <SegmentedControl
        testID="side"
        accessibilityLabel="Side"
        items={[
          { value: "first", label: "First" },
          { value: "second", label: "The second" },
        ]}
        value={side()}
        onChange={({ value }) => side.set(value)}
      />
      <View class="flex-row gap-3">
        <Button testID="save" label="Save" icon={() => <Icon name="check" />} />
        <Switch testID="switch" accessibilityLabel="Relay" checked />
      </View>
      <View class="flex-row items-center gap-3">
        <DateTimeInput testID="time" mode="time" accessibilityLabel="Start" defaultValue="14:30" hourCycle="h23" />
        <Kbd testID="keys" keys="mod+k" />
      </View>
      <Progress testID="progress" accessibilityLabel="Sync" value={30} />
      <Button testID="pick-chinese" label="Chinese" onPress={() => applyPreferences({ locale: "zh-CN" })} />
      <Button testID="pick-arabic" label="Arabic" onPress={() => applyPreferences({ locale: "ar" })} />
      <Button testID="pick-system" label="System" onPress={() => applyPreferences({ locale: "system" })} />
      <Button testID="pick-motion" label="Motion" onPress={() => applyPreferences({ motion: "reduced" })} />
      <Button testID="own-locale" label="Own" onPress={() => setLocale("zh-CN")} />
      <Button
        testID="add-words"
        label="Add"
        onPress={() => addTranslations({ ja: { "xshell-ui.clear": "消去" }, "zh-TW": { "xshell-ui.clear": "清空" } })}
      />
      <Text testID="locale">{`locale ${locale()} ${t("language.name")}`}</Text>
    </View>
  );
}

mount(() => <Window id="main">{Fixture}</Window>);
