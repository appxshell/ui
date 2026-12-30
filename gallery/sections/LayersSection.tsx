// Layers: the levels of a Card on the page, then Panel, Card and ScrollEdge as a small window over a picture.

import { Scroll, signal, View } from "nsh";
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
        Panel · top edge
      </Text>
      <SegmentedControl
        accessibilityLabel="Period"
        items={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
        ]}
        value={period()}
        onChange={({ value }) => period.set(value)}
      />
      <ToggleGroup
        multiple
        accessibilityLabel="Panels"
        value={panels()}
        onChange={({ value }) => panels.set(value)}
        items={[
          { value: "prompt", accessibilityLabel: "Terminal", icon: () => <Icon name="prompt" size={14} /> },
          { value: "clock", accessibilityLabel: "History", icon: () => <Icon name="clock" size={14} /> },
        ]}
      />
      <Button label="Share" />
      <Button label="Done" variant="primary" />
    </View>
  );
}

const MAIL = [
  "Design review",
  "Quarterly report",
  "Lunch on Friday",
  "Release notes",
  "Travel plans",
  "Invoices",
  "Team photo",
];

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
                  title={subject()}
                  subtitle="Passes under both edges as it scrolls"
                />
              )}
            </Each>
          </ListGroup>
        </View>
      </Scroll>
      <ScrollEdge scroll={edges} class="absolute inset-x-0 top-0 h-14 px-(--space-container) pt-2">
        <Text role="label">ScrollEdge · top</Text>
      </ScrollEdge>
      <ScrollEdge scroll={edges} edge="bottom" class="absolute inset-x-0 bottom-0 h-20 items-center justify-end pb-3">
        <Button glass label="ScrollEdge · bottom" />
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
        <Text>On the page</Text>
        <Card class="p-(--space-container)">
          <Text>In another card</Text>
        </Card>
      </Card>
      <Card variant="soft" class={cell()}>
        <Text>Soft</Text>
      </Card>
    </View>
  );
}

export function LayersSection(props: { narrow: boolean }) {
  return (
    <Section title="Layers: Panel · Card · ScrollEdge">
      <Part title="Card" detail="Raised on the page, flat in another card, an overlay or a floating Panel.">
        <Cards narrow={props.narrow} />
      </Part>
      <Scene ground="sunset" class="gap-3">
        <Panel edge="top" class="px-3 py-2">
          <Toolbar />
        </Panel>
        <View class={props.narrow ? "gap-3" : "flex-row items-stretch gap-3"}>
          <Panel edge="left" class={props.narrow ? "p-3" : "w-44 p-3"}>
            <Text role="label">Panel · left edge</Text>
          </Panel>
          <Card class="min-w-0 flex-1 p-(--space-container)">
            <Text role="label">Card</Text>
          </Card>
          <View class="min-w-0 flex-1 items-center justify-center">
            <Panel class="px-3 py-2">
              <Text role="label">Panel · floating</Text>
            </Panel>
          </View>
        </View>
        <Mail />
      </Scene>
    </Section>
  );
}
