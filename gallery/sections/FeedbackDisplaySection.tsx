// Gallery Sections 06 & 07: Badge, Progress, Spinner, Skeleton, Vector Icons & Type Scale.

import { View } from "nsh";
import {
  Badge,
  Icon,
  ICON_PATHS,
  type IconName,
  Progress,
  Separator,
  Skeleton,
  Spinner,
  Surface,
  Text,
} from "xshell-ui";

const ALL_ICON_NAMES = Object.keys(ICON_PATHS) as IconName[];

export function FeedbackDisplaySection(props: { narrow: boolean }) {
  return (
    <View class={props.narrow ? "gap-4" : "flex-row flex-wrap gap-4"}>
      <View class={props.narrow ? "w-full" : "min-w-80 flex-1"}>
        <Surface layer="content" class="p-(--space-container)">
          <View class="gap-3">
            <Text role="title" headingLevel={2}>
              06 · Badge (Soft · Outline · Solid) · Spinner · Skeleton
            </Text>

            <View class="gap-2">
              <View class="flex-row flex-wrap items-center gap-2">
                <Text role="caption" tone="muted">
                  SOFT
                </Text>
                <Badge label="Neutral" />
                <Badge tone="accent" label="Accent" />
                <Badge tone="info" label="Info" />
                <Badge tone="success" label="Success" />
                <Badge tone="warning" label="Warning" />
                <Badge tone="destructive" label="Error" />
              </View>
              <View class="flex-row flex-wrap items-center gap-2">
                <Text role="caption" tone="muted">
                  OUTLINE
                </Text>
                <Badge variant="outline" label="Neutral" />
                <Badge variant="outline" tone="accent" label="Accent" />
                <Badge variant="outline" tone="info" label="Info" />
                <Badge variant="outline" tone="success" label="Success" />
                <Badge variant="outline" tone="warning" label="Warning" />
                <Badge variant="outline" tone="destructive" label="Error" />
              </View>
              <View class="flex-row flex-wrap items-center gap-2">
                <Text role="caption" tone="muted">
                  SOLID
                </Text>
                <Badge variant="solid" label="Neutral" />
                <Badge variant="solid" tone="accent" label="Accent" />
                <Badge variant="solid" tone="info" label="Info" />
                <Badge variant="solid" tone="success" label="Success" />
                <Badge variant="solid" tone="warning" label="Warning" />
                <Badge variant="solid" tone="destructive" label="Error" />
              </View>
            </View>

            <Separator />

            <View class="gap-2.5">
              <Text role="caption" tone="muted">
                PROGRESS · SEMANTIC TONES & INLINE HEADER
              </Text>
              <Progress label="Syncing keys (accent)" value={72} valueVisible />
              <Progress label="Uploading diagnostics (info)" tone="info" value={54} valueVisible />
              <Progress label="Tunnel verified (success)" tone="success" value={100} valueVisible />
              <Progress label="Relay quota (warning)" tone="warning" value={84} valueVisible />
              <Progress label="Storage critical (destructive)" tone="destructive" value={94} valueVisible />
            </View>

            <Separator />

            <View class="flex-row flex-wrap items-center gap-6">
              <View class="flex-row items-center gap-3">
                <Text role="caption" tone="muted">
                  SPINNER
                </Text>
                <Spinner size={12} tone="accent" />
                <Spinner tone="neutral" />
                <Spinner size={22} tone="muted" />
              </View>
              <Separator orientation="vertical" />
              <View class="flex-1 flex-row items-center gap-3">
                <Skeleton shape="circle" width={36} />
                <View class="flex-1">
                  <Skeleton lines={2} />
                </View>
              </View>
            </View>
          </View>
        </Surface>
      </View>

      <View class={props.narrow ? "w-full" : "min-w-80 flex-1"}>
        <Surface layer="content" class="p-(--space-container)">
          <View class="gap-3">
            <Text role="title" headingLevel={2}>
              07 · Vector Icons & Type Scale
            </Text>
            <View class="flex-row flex-wrap items-center gap-3">
              <Each of={ALL_ICON_NAMES} key={(name) => name}>
                {(name) => (
                  <View class="bg-muted items-center justify-center rounded-(--radius-control) p-2">
                    <Icon name={name()} tone={name() === "sparkles" ? "accent" : "neutral"} />
                  </View>
                )}
              </Each>
            </View>
            <Separator />
            <View class="gap-1">
              <Text role="headline">Headline · Native feel, one family</Text>
              <Text role="title">Title · Quiet surfaces and crisp hierarchy</Text>
              <Text role="body">Body · Product line overrides only primary accent across any theme.</Text>
              <Text role="detail" tone="muted">
                Detail · Secondary copy, subtitles and field help
              </Text>
              <Text role="caption" mono tabular tone="muted">
                14 ms · 0x7f3a · 22 ATOMS + 6 OVERLAYS · 2026-12-21
              </Text>
            </View>
          </View>
        </Surface>
      </View>
    </View>
  );
}
