// External dependencies
import memoizeOne from "memoize-one";
import {
  mdiAlphabeticalVariant,
  mdiFormatListNumbered,
  mdiLayers,
  mdiLayersOutline,
  mdiNumeric,
  mdiDockLeft,
  mdiDockRight,
  mdiSimpleIcons,
  mdiGestureTap,
  mdiPaletteOutline,
} from "@mdi/js";
import type { HassEntityState } from "home-assistant-js-websocket";

// Internalized external dependencies
import { compareClimateHvacModes } from "../../dependencies/ha";
import type { HaFormSchema } from "../../dependencies/mushroom";

// Editor utilities
import { localize } from "../../utils/localize";

export const headerSchema = [
  {
    name: "header",
    type: "string",
  },
] as const satisfies readonly HaFormSchema[];

export const entitiesSchema = [
  {
    name: "entities",
    iconPath: mdiFormatListNumbered,
    type: "expandable",
    expanded: true,
    flatten: true,
    schema: [
      {
        name: "entity",
        selector: { entity: {} },
      },
      {
        name: "entity2",
        selector: { entity: {} },
      },
    ],
  },
] as const satisfies readonly HaFormSchema[];

const LAYOUT_OPTIONS = (language: string) => [
  { value: "default", label: localize(language, "default") },
  { value: "equal", label: localize(language, "equal") },
];

const NEEDLE_STYLE_OPTIONS = (language: string) => [
  { value: "default", label: localize(language, "default") },
  { value: "ha", label: localize(language, "ha") },
];

export const layoutSchema = (language: string) => {
  return [
    {
      name: "styling",
      iconPath: mdiPaletteOutline,
      type: "expandable",
      expanded: true,
      flatten: true,
      schema: [
        {
          name: "layout",
          selector: {
            select: {
              mode: "dropdown",
              options: LAYOUT_OPTIONS(language),
            },
          },
        },
        {
          name: "needle_style",
          selector: {
            select: {
              mode: "dropdown",
              options: NEEDLE_STYLE_OPTIONS(language),
            },
          },
        },
      ],
    },
  ];
};

export const titlesSchema = [
  {
    name: "titles",
    iconPath: mdiAlphabeticalVariant,
    type: "expandable",
    flatten: false,
    schema: [
      {
        name: "primary",
        iconPath: mdiLayers,
        type: "expandable",
        flatten: false,
        expanded: true,
        schema: [
          {
            name: "value",
            selector: { template: {} },
          },
          {
            name: "color",
            selector: { template: {} },
          },
          {
            name: "font_size",
            selector: { template: {} },
          },
        ],
      },
      {
        name: "secondary",
        iconPath: mdiLayersOutline,
        type: "expandable",
        flatten: false,
        schema: [
          {
            name: "value",
            selector: { template: {} },
          },
          {
            name: "color",
            selector: { template: {} },
          },
          {
            name: "font_size",
            selector: { template: {} },
          },
        ],
      },
    ],
  },
] as const satisfies readonly HaFormSchema[];

export const valueTextsSchema = [
  {
    name: "value_texts",
    iconPath: mdiNumeric,
    type: "expandable",
    flatten: false,
    schema: [
      { type: "constant", name: "value_texts_note1" },
      {
        type: "constant",
        name: "value_texts_note2",
        value: 'secondary: ""',
      },
      { type: "constant", name: "value_texts_note3" },
      {
        name: "primary",
        iconPath: mdiLayers,
        type: "expandable",
        flatten: false,
        expanded: true,
        schema: [
          {
            name: "value",
            selector: { template: {} },
          },
          {
            name: "color",
            selector: { template: {} },
          },
          {
            name: "unit_of_measurement",
            selector: { template: {} },
          },
          {
            name: "unit_before_value",
            selector: { boolean: {} },
          },
          {
            name: "font_size_reduction",
            selector: {
              number: {
                mode: "slider",
                step: 0.5,
                max: 15,
                min: 0,
              },
            },
          },
        ],
      },
      {
        name: "secondary",
        iconPath: mdiLayersOutline,
        type: "expandable",
        flatten: false,
        schema: [
          {
            name: "value",
            selector: { template: {} },
          },
          {
            name: "color",
            selector: { template: {} },
          },
          {
            name: "unit_of_measurement",
            selector: { template: {} },
          },
          {
            name: "unit_before_value",
            selector: { boolean: {} },
          },
        ],
      },
    ],
  },
] as const satisfies readonly HaFormSchema[];

const ICON_TYPE_OPTIONS = (language: string) => [
  { value: "battery", label: localize(language, "battery") },
  { value: "fan-mode", label: localize(language, "fan_mode") },
  { value: "hvac-mode", label: localize(language, "hvac_mode") },
  { value: "preset-mode", label: localize(language, "preset_mode") },
  { value: "swing-mode", label: localize(language, "swing_mode") },
  { value: "template", label: localize(language, "template") },
];

export type IconType =
  | "battery"
  | "fan-mode"
  | "hvac-mode"
  | "preset-mode"
  | "swing-mode"
  | "template";
type MaybeIconType = IconType | undefined;

const iconSideSchema = (
  language: string,
  side: "left" | "right",
  iconType: MaybeIconType,
  hide_label?: boolean
) => {
  const iconPath = side === "left" ? mdiDockLeft : mdiDockRight;

  const typeField = {
    name: "type",
    selector: {
      select: {
        mode: "dropdown",
        options: ICON_TYPE_OPTIONS(language),
      },
    },
  };

  const batteryFields = [
    { name: "value", selector: { entity: { domain: ["sensor"] } } },
    { name: "state", selector: { entity: { domain: ["sensor"] } } },
    {
      type: "grid",
      schema: [
        {
          name: "threshold",
          selector: {
            number: { mode: "box", step: "any", min: 0, max: 100 },
          },
        },
        { name: "hide_label", selector: { boolean: {} } },
      ],
    },
    ...(!hide_label
      ? ([
          { name: "label_color", selector: { template: {} } },
        ] as const satisfies readonly HaFormSchema[])
      : []),
  ];

  const climateModeFields = [
    { name: "value", selector: { entity: { domain: ["climate"] } } },
    { name: "hide_label", selector: { boolean: {} } },
    ...(!hide_label
      ? ([
          { name: "label_color", selector: { template: {} } },
        ] as const satisfies readonly HaFormSchema[])
      : []),
  ];

  const templateFields = [{ name: "value", selector: { template: {} } }];

  const extra =
    iconType === "battery"
      ? batteryFields
      : iconType === "fan-mode" ||
          iconType === "hvac-mode" ||
          iconType === "preset-mode" ||
          iconType === "swing-mode"
        ? climateModeFields
        : iconType === "template"
          ? templateFields
          : [];

  return {
    name: side,
    iconPath,
    type: "expandable",
    flatten: false,
    expanded: false,
    schema: [typeField, ...extra],
  };
};

export const iconsSchema = memoizeOne(
  (
    language: string,
    iconLeftType: MaybeIconType,
    iconLeftHideLabel: boolean | undefined,
    iconRightType: MaybeIconType,
    iconRightHideLabel: boolean | undefined
  ) => [
    {
      name: "icons",
      iconPath: mdiSimpleIcons,
      type: "expandable",
      flatten: false,
      schema: [
        iconSideSchema(language, "left", iconLeftType, iconLeftHideLabel),
        iconSideSchema(language, "right", iconRightType, iconRightHideLabel),
      ],
    },
  ]
);

export const interactionsSchema = [
  {
    name: "interactions",
    type: "expandable",
    flatten: true,
    iconPath: mdiGestureTap,
    schema: [
      {
        name: "tap_action",
        selector: {
          ui_action: {
            default_action: "more-info",
          },
        },
      },
      {
        name: "primary_value_text_tap_action",
        selector: {
          ui_action: {
            default_action: "none",
          },
        },
      },
      {
        name: "secondary_value_text_tap_action",
        selector: {
          ui_action: {
            default_action: "none",
          },
        },
      },
      {
        name: "",
        type: "optional_actions",
        flatten: true,
        schema: (
          [
            "hold_action",
            "double_tap_action",
            "primary_value_text_hold_action",
            "primary_value_text_double_tap_action",
            "secondary_value_text_hold_action",
            "secondary_value_text_double_tap_action",
            "icon_left_tap_action",
            "icon_left_hold_action",
            "icon_left_double_tap_action",
            "icon_right_tap_action",
            "icon_right_hold_action",
            "icon_right_double_tap_action",
          ] as const
        ).map((action) => ({
          name: action,
          selector: {
            ui_action: {
              default_action: "none" as const,
            },
          },
        })),
      },
    ],
  },
] as const;

export const featureEntitySchema = [
  {
    type: "constant",
    name: "features_max_icons",
  },
  {
    name: "feature_entity",
    selector: {
      entity: {
        domain: ["climate"],
      },
    },
  },
] as const satisfies readonly HaFormSchema[];

export const featuresAdjustTemperatureSchema = memoizeOne(
  () =>
    [
      {
        type: "constant",
        name: "adjust_temperature_text",
      },
    ] as const satisfies readonly HaFormSchema[]
);

export const featuresClimateFanModesSchema = memoizeOne(
  (
    language: string,
    stateObj: HassEntityState | undefined,
    customizeModes: boolean
  ) =>
    [
      {
        name: "fan_style",
        selector: {
          select: {
            multiple: false,
            mode: "list",
            options: ["dropdown", "icons"].map((mode) => ({
              value: mode,
              label: localize(language, mode),
            })),
          },
        },
      },
      {
        name: "customise_fan_modes",
        selector: { boolean: {} },
      },
      ...(customizeModes
        ? ([
            {
              name: "fan_modes",
              selector: {
                select: {
                  reorder: true,
                  multiple: true,
                  options: (stateObj?.attributes.fan_modes || [])
                    .concat()
                    .map((mode) => ({
                      value: mode,
                      label: localize(
                        language,
                        `features.fan_modes.${mode.toLowerCase()}`
                      ),
                    })),
                },
              },
            },
          ] as const satisfies readonly HaFormSchema[])
        : []),
    ] as const satisfies readonly HaFormSchema[]
);

export const featuresClimateHvacModesSchema = memoizeOne(
  (
    language: string,
    stateObj: HassEntityState | undefined,
    customizeModes: boolean
  ) =>
    [
      {
        name: "hvac_style",
        selector: {
          select: {
            multiple: false,
            mode: "list",
            options: ["dropdown", "icons"].map((mode) => ({
              value: mode,
              label: localize(language, mode),
            })),
          },
        },
      },
      {
        name: "customise_hvac_modes",
        selector: { boolean: {} },
      },
      ...(customizeModes
        ? ([
            {
              name: "hvac_modes",
              selector: {
                select: {
                  reorder: true,
                  multiple: true,
                  options: (stateObj?.attributes.hvac_modes || [])
                    .concat()
                    .sort(compareClimateHvacModes)
                    .map((mode) => ({
                      value: mode,
                      label: localize(
                        language,
                        `features.hvac_modes.${mode.toLowerCase()}`
                      ),
                    })),
                },
              },
            },
          ] as const satisfies readonly HaFormSchema[])
        : []),
    ] as const satisfies readonly HaFormSchema[]
);

export const featuresClimatePresetModesSchema = memoizeOne(
  (
    language: string,
    stateObj: HassEntityState | undefined,
    customizeModes: boolean
  ) =>
    [
      {
        name: "preset_style",
        selector: {
          select: {
            multiple: false,
            mode: "list",
            options: ["dropdown", "icons"].map((mode) => ({
              value: mode,
              label: localize(language, mode),
            })),
          },
        },
      },
      {
        name: "customise_preset_modes",
        selector: { boolean: {} },
      },
      ...(customizeModes
        ? ([
            {
              name: "preset_modes",
              selector: {
                select: {
                  reorder: true,
                  multiple: true,
                  options: (stateObj?.attributes.preset_modes || [])
                    .concat()
                    .map((mode) => ({
                      value: mode,
                      label: localize(
                        language,
                        `features.preset_modes.${mode.toLowerCase()}`
                      ),
                    })),
                },
              },
            },
          ] as const satisfies readonly HaFormSchema[])
        : []),
    ] as const satisfies readonly HaFormSchema[]
);

export const featuresClimateSwingModesSchema = memoizeOne(
  (
    language: string,
    stateObj: HassEntityState | undefined,
    customizeModes: boolean
  ) =>
    [
      {
        name: "swing_style",
        selector: {
          select: {
            multiple: false,
            mode: "list",
            options: ["dropdown", "icons"].map((mode) => ({
              value: mode,
              label: localize(language, mode),
            })),
          },
        },
      },
      {
        name: "customise_swing_modes",
        selector: { boolean: {} },
      },
      ...(customizeModes
        ? ([
            {
              name: "swing_modes",
              selector: {
                select: {
                  reorder: true,
                  multiple: true,
                  options: (stateObj?.attributes.swing_modes || [])
                    .concat()
                    .map((mode) => ({
                      value: mode,
                      label: localize(
                        language,
                        `features.swing_modes.${mode.toLowerCase()}`
                      ),
                    })),
                },
              },
            },
          ] as const satisfies readonly HaFormSchema[])
        : []),
    ] as const satisfies readonly HaFormSchema[]
);

export const featuresCustomSchema = memoizeOne(
  () =>
    [
      {
        type: "constant",
        name: "custom_text",
      },
      {
        name: "page_icon",
        selector: { icon: {} },
      },
      {
        name: "page_icon_color",
        selector: { text: {} },
      },
    ] as const satisfies readonly HaFormSchema[]
);

export const featuresOverviewSchema = memoizeOne(
  () =>
    [
      {
        name: "separated_overview",
        selector: { boolean: {} },
      },
    ] as const satisfies readonly HaFormSchema[]
);
