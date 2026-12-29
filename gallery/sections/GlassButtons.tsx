// Buttons drawn as glass, over a picture.

import { View } from "nsh";
import { Button, Icon, IconButton } from "xshell-ui";

export function GlassButtons() {
  return (
    <View testID="glass-buttons" class="flex-row flex-wrap items-center gap-3">
      <Button testID="glass-primary" glass variant="primary" label="Save" />
      <Button testID="glass-secondary" glass label="Share" />
      <Button testID="glass-ghost" glass variant="ghost" label="Skip" />
      <Button testID="glass-destructive" glass variant="destructive" label="Delete" />
      <Button testID="glass-clear" glass="clear" label="Clear" />
      <Button glass disabled label="Disabled" />
      <IconButton glass accessibilityLabel="Add" icon={<Icon name="plus" />} />
      <IconButton glass variant="primary" accessibilityLabel="Search" icon={<Icon name="search" />} />
    </View>
  );
}
