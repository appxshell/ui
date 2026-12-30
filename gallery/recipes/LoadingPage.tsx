// Recipe: a page that loads its rows: nothing at first, then placeholders in the shape of the rows, which fade out as the
// rows fade in; and a way to try again when it fails. Copy it and put the app's own rows in.

import { announce, createAnimatedValue, effect, resource, Scroll, signal, untracked, View } from "nsh";
import { t } from "nsh/i18n";
import { animateSpring, Avatar, Button, ListGroup, ListRow, Skeleton, Text } from "xshell-ui";

export type Message = { id: string; from: string; text: string };

/** A wait shorter than this shows nothing: placeholders that flash by are worse than none. */
const QUIET_MS = 150;
const AVATAR_SIZE = 32;

/**
 * A row with nothing in it yet. The blank `subtitle` makes it as high as a real row of two lines, so nothing moves when
 * the rows come.
 */
function PlaceholderRow() {
  return (
    <ListRow title="" subtitle=" " leading={<Skeleton shape="circle" width={AVATAR_SIZE} />}>
      <View class="gap-2">
        <Skeleton width="40%" height={12} />
        <Skeleton width="75%" height={12} />
      </View>
    </ListRow>
  );
}

export function LoadingPage(props: { load: () => Promise<readonly Message[]>; testID?: string }) {
  const messages = resource(() => props.load());
  const placeholders = signal(false);
  /** 0 while the placeholders stand, 1 once the rows do; between them the two cross. */
  const arrived = createAnimatedValue(0);

  const failed = () => messages() === undefined && messages.error() !== undefined;
  const waiting = () => messages() === undefined && !failed();

  effect(() => {
    if (!waiting()) return undefined;
    const timer = setTimeout(() => placeholders.set(true), QUIET_MS);
    return () => clearTimeout(timer);
  });

  effect(() => {
    if (messages() === undefined) return;
    if (untracked(placeholders)) void animateSpring(arrived, 1, "smooth").then(() => placeholders.set(false));
    else arrived.set(1);
  });

  effect(() => {
    if (!failed()) return;
    placeholders.set(false);
    announce(untracked(() => t("loadFailed")));
  });

  return (
    <View testID={props.testID} class="bg-background flex-1" accessibilityState={{ busy: messages.loading() }}>
      <If when={messages()}>
        {(rows) => (
          <View class="flex-1" style={{ opacity: arrived }}>
            <Scroll class="flex-1">
              <ListGroup accessibilityLabel={t("messages")}>
                <Each of={rows()} key={(message) => message.id}>
                  {(message) => (
                    <ListRow
                      testID={"message-" + message().id}
                      leading={<Avatar name={message().from} accessibilityLabel="" size={AVATAR_SIZE} />}
                      title={message().from}
                      subtitle={message().text}
                    />
                  )}
                </Each>
              </ListGroup>
            </Scroll>
          </View>
        )}
      </If>
      <If when={placeholders()}>
        <View
          testID="placeholders"
          class="pointer-events-none absolute inset-0 overflow-hidden"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ opacity: arrived.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }}
        >
          <ListGroup>
            <Each of={[0, 1, 2, 3, 4]} key="index">
              {(i) => (
                <View testID={"placeholder-" + String(i())}>
                  <PlaceholderRow />
                </View>
              )}
            </Each>
          </ListGroup>
        </View>
      </If>
      <If when={failed()}>
        <View class="flex-1 items-center justify-center gap-4 p-8">
          <View class="items-center gap-1">
            <Text role="headline">{t("loadFailed")}</Text>
            <Text role="caption" tone="muted">
              {t("checkConnection")}
            </Text>
          </View>
          {/* It stays while the next try runs, so the page does not jump back to placeholders */}
          <Button testID="retry" label={t("tryAgain")} busy={messages.loading()} onPress={() => messages.refetch()} />
        </View>
      </If>
    </View>
  );
}
