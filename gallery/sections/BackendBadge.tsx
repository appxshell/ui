// BackendBadge: the label of Sections 10 and 11 that names what really draws a sample.

import { Badge } from "xshell-ui";
import type { MaterialPath } from "xshell-ui/theme";

const BACKEND_BADGE: Record<MaterialPath, { label: string; tone: "info" | "accent" | "success" | "neutral" }> = {
  native: { label: "native", tone: "info" },
  shader: { label: "wgsl", tone: "accent" },
  css: { label: "css", tone: "success" },
  solid: { label: "solid", tone: "neutral" },
};

/** Names the backend that was asked for, and the one drawn instead when this host lacks it (`native → css`). */
export function BackendBadge(props: {
  requested: MaterialPath;
  path: MaterialPath;
  /** On tinted glass, whose tone a soft badge does not read on. */
  solid?: boolean;
}) {
  const label = () =>
    props.path === props.requested
      ? BACKEND_BADGE[props.path].label
      : `${BACKEND_BADGE[props.requested].label} → ${BACKEND_BADGE[props.path].label}`;
  return <Badge variant={props.solid ? "solid" : "soft"} tone={BACKEND_BADGE[props.path].tone} label={label()} />;
}
