// min-max-indicator.ts
import type { SVGTemplateResult } from "lit";
import { svg, nothing } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { ifDefined } from "lit/directives/if-defined.js";

import { MAIN_GAUGE } from "../../constants/svg/main-gauge";
import { INNER_GAUGE } from "../../constants/svg/inner-gauge";

import type { MinMaxIndicator } from "../types/indicators";
import type { AnimationSpeed, Gauge, Layout } from "../types/types";
import { DEFAULTS } from "../../constants/defaults";

const defaultShape = (gauge: Gauge, layout: Layout) =>
  gauge === "main"
    ? MAIN_GAUGE[layout].minMax.indicator
    : INNER_GAUGE[layout].minMax.indicator;

const labelTextPath = (
  gauge: Gauge,
  layout: Layout,
  hasInner: boolean
): string | undefined => {
  if (gauge === "inner") return INNER_GAUGE[layout].minMax.labelTextPath;
  return hasInner
    ? MAIN_GAUGE[layout].minMax.labelTextPathWithInner
    : MAIN_GAUGE[layout].minMax.labelTextPath;
};

export function renderMinMaxIndicator(
  gauge: Gauge,
  layout: Layout,
  type: "min" | "max",
  isRounded: boolean,
  animationSpeed: AnimationSpeed,
  opts: MinMaxIndicator
): SVGTemplateResult {
  const { angle, customColor, opacity, customShape, label } = opts;
  const _angle = type === "min" ? angle : angle * -1;

  // Layouts without a label text path for this gauge don't support labels
  const labelPath = label
    ? labelTextPath(gauge, layout, label.hasInner)
    : undefined;

  let labelTextAngle: number;
  let labelTextStartOffset: string;

  if (labelPath) {
    labelTextAngle = type === "min" ? _angle - 5 : _angle + 5;
    labelTextStartOffset = type === "min" ? "100%" : "0%";
  }

  return svg`
    <g clip-path=${ifDefined(isRounded ? `url(#${gauge}-rounding)` : undefined)}>
      <g 
        class=${classMap({
          "slow-transition": animationSpeed === "normal",
          "normal-transition": animationSpeed === "fast",
        })} 
        style=${styleMap({ transform: `rotate(${_angle}deg)`, transformOrigin: "0px 0px" })}
      >
        <path
          d=${customShape ?? defaultShape(gauge, layout)}
          style=${styleMap({
            fill: customColor ?? DEFAULTS.ui.minMaxIndicators.fill,
            "fill-opacity": opacity ?? DEFAULTS.ui.minMaxIndicators.opacity,
            stroke: `var(--${gauge}-${type}-indicator-stroke-color)`,
            "stroke-width": `var(--${gauge}-${type}-indicator-stroke-width)`,
          })}
        ></path>
      </g>

      ${
        label && labelPath
          ? svg`
          <g
            class=${classMap({
              "slow-transition": animationSpeed === "normal",
              "normal-transition": animationSpeed === "fast",
            })} 
            id="${gauge}-${type}-indicator-label-group" 
            transform="rotate(${labelTextAngle!} 0 0)"
            >
            <path
              id="${gauge}-${type}-indicator-label-path"
              d="${labelPath}"
              style=${styleMap({
                fill: "none",
              })}>
          
            > </path>

            <text
              class="label-text"
              id="${gauge}-${type}-indicator-label"
              style=${styleMap({
                fill:
                  label.customColor ?? DEFAULTS.ui.minMaxIndicators.labelColor,
                "text-anchor": type === "min" ? "end" : undefined,
                stroke: `var(--${gauge}-${type}-indicator-label-stroke-color)`,
                "stroke-width": `var(--${gauge}-${type}-indicator-label-stroke-width)`,
                "paint-order": "stroke",
              })}
              dominant-baseline="middle"
            >
              <textPath
                href=${`#${gauge}-${type}-indicator-label-path`}
                startOffset="${labelTextStartOffset!}"
              >
                ${label.text}
              </textPath>
            </text>
          </g>`
          : nothing
      }
    </g>`;
}
