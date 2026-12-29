// Feedback: Badge, Progress, Spinner and Skeleton.

import { View } from "nsh";
import { Badge, Progress, Skeleton, Spinner } from "xshell-ui";

import { Part, Row, Section } from "./Section";

const TONES = [
  { tone: "neutral", label: "Neutral" },
  { tone: "accent", label: "Accent" },
  { tone: "info", label: "Info" },
  { tone: "success", label: "Success" },
  { tone: "warning", label: "Warning" },
  { tone: "destructive", label: "Error" },
] as const;

export function FeedbackSection(props: { class?: string }) {
  return (
    <Section title="Feedback: Badge · Progress · Spinner · Skeleton" class={props.class}>
      <Part title="Badge" detail="Soft and solid, in each tone.">
        <Each of={["soft", "solid"] as const} key={(variant) => variant}>
          {(variant) => (
            <Row>
              <Each of={TONES} key={(item) => item.tone}>
                {(item) => <Badge variant={variant()} tone={item().tone} label={item().label} />}
              </Each>
            </Row>
          )}
        </Each>
      </Part>
      <Part title="Progress">
        <Progress label="Syncing keys (accent)" value={72} valueVisible />
        <Progress label="Uploading diagnostics (info)" tone="info" value={54} valueVisible />
        <Progress label="Tunnel verified (success)" tone="success" value={100} valueVisible />
        <Progress label="Relay quota (warning)" tone="warning" value={84} valueVisible />
        <Progress label="Storage critical (destructive)" tone="destructive" value={94} valueVisible />
        <Progress label="Connecting (no end known)" indeterminate />
      </Part>
      <Part title="Spinner and Skeleton">
        <View class="flex-row items-center gap-6">
          <Row>
            <Spinner size={12} tone="accent" />
            <Spinner tone="neutral" />
            <Spinner size={22} tone="muted" />
          </Row>
          <View class="min-w-0 flex-1 flex-row items-center gap-3">
            <Skeleton shape="circle" width={36} />
            <View class="min-w-0 flex-1">
              <Skeleton lines={2} />
            </View>
          </View>
        </View>
      </Part>
    </Section>
  );
}
