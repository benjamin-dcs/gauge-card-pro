import z from "zod";
import {
  GaugeSegmentSchemaFrom,
  GaugeSegmentSchemaPos,
} from "../../card/types/types";
import type { Layout } from "../../card/types/types";
import { INNER_GAUGE } from "../../constants/svg/inner-gauge";
import type { EditorRenderContext } from "../types";
import {
  enableInnerSchema,
  innerGaugeSchema as _innerGaugeSchema,
} from "./innerGaugeSchemas";
import { DEFAULTS } from "../../constants/defaults";
import { hasTemplate } from "../../dependencies/ha/common/string/has-template";
import { html, nothing } from "lit";
import { localize } from "../../utils/localize";
import { isArraySorted } from "../utils";

export function renderInnerGaugeTab(ctx: EditorRenderContext, config) {
  const hass = ctx.hass;
  const language = hass.locale.language;

  const enabelInner = config.inner !== undefined;

  let isSeverity: boolean;
  let fromSegments;
  let posSegments;
  let segmentsType: "from" | "pos" | "template" | "none";
  let showSegmentsPanel: boolean;
  let showSortSegmentsButton: boolean;
  let _hasGradient: boolean | undefined;
  let showConvertAlert: boolean;
  let innerGaugeSchema;

  if (enabelInner) {
    const _segments = config.inner!.segments;
    const hasSegments = _segments != null;
    fromSegments = z.array(GaugeSegmentSchemaFrom).safeParse(_segments);
    posSegments = z.array(GaugeSegmentSchemaPos).safeParse(_segments);
    segmentsType = fromSegments.success
      ? "from"
      : posSegments.success
        ? "pos"
        : hasSegments && typeof _segments === "string"
          ? "template"
          : "none";

    showSegmentsPanel = segmentsType !== "template";
    showSortSegmentsButton =
      Array.isArray(_segments) &&
      _segments.length > 1 &&
      !isArraySorted(_segments, segmentsType);

    _hasGradient =
      config.inner!.gradient ||
      (config.inner?.mode === "severity" && config.inner?.gradient_background);
    showConvertAlert = segmentsType !== "none" && _hasGradient === true;

    const inner_mode = config.inner?.mode ?? DEFAULTS.inner.mode;
    isSeverity = inner_mode === "severity";

    const showSeverityGaugeOptions = isSeverity;
    const showGradientBackgroundOptions =
      (isSeverity && config.inner?.gradient_background) ?? false;

    const showGradientOptions = ["static", "needle"].includes(inner_mode);

    const minIndicatorType = config.inner?.min_indicator?.type ?? undefined;
    const hasMinIndicatorLabel = config.inner?.min_indicator?.label ?? false;
    const maxIndicatorType = config.inner?.max_indicator?.type ?? undefined;
    const hasMaxIndicatorLabel = config.inner?.max_indicator?.label ?? false;
    const setpointType = config.inner?.setpoint?.type ?? undefined;

    // Inner min/max indicator labels are only available for layouts that
    // define a label text path for the inner gauge (currently `equal`).
    const layout: Layout = config.layout ?? DEFAULTS.ui.layout;
    const supportsIndicatorLabels =
      INNER_GAUGE[layout].minMax.labelTextPath !== undefined;

    innerGaugeSchema = _innerGaugeSchema(
      language,
      config.entity2,
      !hasTemplate(config.inner?.min),
      !hasTemplate(config.inner?.max),
      hasSegments,
      showSeverityGaugeOptions,
      showGradientBackgroundOptions,
      showGradientOptions,
      minIndicatorType,
      hasMinIndicatorLabel,
      maxIndicatorType,
      hasMaxIndicatorLabel,
      setpointType,
      supportsIndicatorLabels
    );
  }

  return html`
    ${ctx.createHAForm(config, enableInnerSchema)}
    ${
      enabelInner
        ? html` <div class="content">
            ${
              showSegmentsPanel!
                ? html` <ha-expansion-panel
                    class="expansion-panel"
                    outlined
                    expanded
                    .header="${localize(language, "segments")}"
                  >
                    <ha-icon slot="leading-icon" icon="mdi:segment"></ha-icon>
                    <div class="content">
                      ${
                        showConvertAlert!
                          ? ctx.createConvertSegmentsAlert(
                              "inner",
                              isSeverity!,
                              segmentsType!
                            )
                          : nothing
                      }
                      ${
                        segmentsType! === "from"
                          ? html`${fromSegments!.data!.map((segment, index) => {
                              return ctx.createSegmentPanel(
                                "inner",
                                "from",
                                segment,
                                index
                              );
                            })}`
                          : segmentsType! === "pos"
                            ? html`${posSegments.data!.map((segment, index) => {
                                return ctx.createSegmentPanel(
                                  "inner",
                                  "pos",
                                  segment,
                                  index
                                );
                              })}`
                            : nothing
                      }
                      ${ctx.createButton(
                        localize(language, "add_segment"),
                        () => ctx.addSegment("inner"),
                        "mdi:plus",
                        "small",
                        "brand",
                        "filled"
                      )}
                      ${
                        showSortSegmentsButton!
                          ? ctx.createButton(
                              localize(language, "sort"),
                              () => ctx.sortSegments("inner"),
                              "mdi:sort",
                              "small",
                              "neutral",
                              "plain"
                            )
                          : nothing
                      }
                    </div>
                  </ha-expansion-panel>`
                : nothing
            }
            ${ctx.createHAForm(config, innerGaugeSchema, true, "inner")}
          </div>`
        : nothing
    }
  `;
}
