// Layers: the levels of a Card on the page, then Panel, Card and ScrollEdge as a small window over a picture.

import { Scroll, signal, View } from "nsh";
import { t } from "nsh/i18n";
import {
  Button,
  Card,
  createScrollEdges,
  Icon,
  ListGroup,
  ListRow,
  Panel,
  ScrollEdge,
  SegmentedControl,
  Text,
  ToggleGroup,
} from "xshell-ui";

import { Scene } from "./Scene";
import { Part, Section } from "./Section";

function Toolbar() {
  const period = signal("week");
  const panels = signal<string[]>(["prompt"]);
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Text role="label" class="grow">
        {t("panelTop")}
      </Text>
      <SegmentedControl
        accessibilityLabel={t("period")}
        items={[
          { value: "day", label: t("day") },
          { value: "week", label: t("week") },
        ]}
        value={period()}
        onChange={({ value }) => period.set(value)}
      />
      <ToggleGroup
        multiple
        accessibilityLabel={t("panels")}
        value={panels()}
        onChange={({ value }) => panels.set(value)}
        items={[
          { value: "prompt", accessibilityLabel: t("terminal"), icon: () => <Icon name="prompt" size={14} /> },
          { value: "clock", accessibilityLabel: t("history"), icon: () => <Icon name="clock" size={14} /> },
        ]}
      />
      <Button label={t("share")} />
      <Button label={t("done")} variant="primary" />
    </View>
  );
}

const MAIL = [
  "designReview",
  "quarterlyReport",
  "lunchOnFriday",
  "releaseNotes",
  "travelPlans",
  "invoices",
  "teamPhoto",
] as const;

/** A list that passes under its title and under a button at its foot. */
function Mail() {
  const edges = createScrollEdges();
  return (
    <View class="bg-background relative h-60 overflow-hidden rounded-(--radius-container)">
      <Scroll
        testID="demo-edges"
        class="flex-1"
        onScroll={edges.onScroll}
        scrollEventThrottle={16}
        contentOffset={{ y: 60 }}
      >
        <View class="pt-10 pb-12">
          <ListGroup>
            <Each of={MAIL}>
              {(subject) => (
                <ListRow
                  leading={<Icon name="info" size={16} tone="accent" />}
                  title={t(subject())}
                  subtitle={t("passesUnder")}
                />
              )}
            </Each>
          </ListGroup>
        </View>
      </Scroll>
      <ScrollEdge scroll={edges} class="absolute inset-x-0 top-0 h-14 px-(--space-container) pt-2">
        <Text role="label">{t("scrollEdgeTop")}</Text>
      </ScrollEdge>
      <ScrollEdge scroll={edges} edge="bottom" class="absolute inset-x-0 bottom-0 h-20 items-center justify-end pb-3">
        <Button glass label={t("scrollEdgeBottom")} />
      </ScrollEdge>
    </View>
  );
}

/** The levels of a card, on the page itself. */
function Cards(props: { narrow: boolean }) {
  const cell = () => (props.narrow ? "p-(--space-container)" : "min-w-0 flex-1 p-(--space-container)");
  return (
    <View testID="demo-cards" class={props.narrow ? "gap-4" : "flex-row items-start gap-4"}>
      <Card class={["gap-3", cell()].join(" ")}>
        <Text>{t("onThePage")}</Text>
        <Card class="p-(--space-container)">
          <Text>{t("inAnotherCard")}</Text>
        </Card>
      </Card>
      <Card variant="soft" class={cell()}>
        <Text>{t("soft")}</Text>
      </Card>
    </View>
  );
}

export function LayersSection(props: { narrow: boolean }) {
  return (
    <Section title={t("sectionLayers")}>
      <Part title="Card" detail={t("cardDetail")}>
        <Cards narrow={props.narrow} />
      </Part>
      <Scene ground="sunset" class="gap-3">
        <Panel edge="top" class="px-3 py-2">
          <Toolbar />
        </Panel>
        <View class={props.narrow ? "gap-3" : "flex-row items-stretch gap-3"}>
          <Panel edge="left" class={props.narrow ? "p-3" : "w-44 p-3"}>
            <Text role="label">{t("panelLeft")}</Text>
          </Panel>
          <Card class="min-w-0 flex-1 p-(--space-container)">
            <Text role="label">Card</Text>
          </Card>
          <View class="min-w-0 flex-1 items-center justify-center">
            <Panel class="px-3 py-2">
              <Text role="label">{t("panelFloating")}</Text>
            </Panel>
          </View>
        </View>
        <Mail />
      </Scene>
    </Section>
  );
}
