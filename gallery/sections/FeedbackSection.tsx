// Feedback: Badge, Progress, Spinner and Skeleton.

import { View } from "nsh";
import { t } from "nsh/i18n";
import { Badge, Progress, Skeleton, Spinner } from "xshell-ui";

import { Part, Row, Section } from "./Section";

const TONES = [
  { tone: "neutral", label: "neutral" },
  { tone: "accent", label: "accent" },
  { tone: "info", label: "info" },
  { tone: "success", label: "success" },
  { tone: "warning", label: "warning" },
  { tone: "destructive", label: "error" },
] as const;

export function FeedbackSection(props: { class?: string }) {
  return (
    <Section title={t("sectionFeedback")} class={props.class}>
      <Part title="Badge" detail={t("badgeDetail")}>
        <Each of={["soft", "solid"] as const} key={(variant) => variant}>
          {(variant) => (
            <Row>
              <Each of={TONES} key={(item) => item.tone}>
                {(item) => <Badge variant={variant()} tone={item().tone} label={t(item().label)} />}
              </Each>
            </Row>
          )}
        </Each>
      </Part>
      <Part title="Progress">
        <Progress label={t("syncingKeys")} value={72} valueVisible />
        <Progress label={t("uploadingDiagnostics")} tone="info" value={54} valueVisible />
        <Progress label={t("tunnelVerified")} tone="success" value={100} valueVisible />
        <Progress label={t("relayQuota")} tone="warning" value={84} valueVisible />
        <Progress label={t("storageCritical")} tone="destructive" value={94} valueVisible />
        <Progress label={t("connecting")} indeterminate />
      </Part>
      <Part title={t("spinnerAndSkeleton")}>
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
