//=============================================================================
// MIN/MAX INDICATORS
//=============================================================================

type MinMaxIndicatorLabel = {
  text: string;
  customColor?: string;
  /** Main gauge only: the label path moves outward when an inner gauge is shown */
  hasInner: boolean;
};
export type MinMaxIndicator = {
  angle: number;
  customColor?: string;
  opacity?: number;
  customShape?: string;
  /** Main gauge: any layout. Inner gauge: `equal` layout only. */
  label?: MinMaxIndicatorLabel;
};

export type MainMinMaxIndicator = MinMaxIndicator;
export type InnerMinMaxIndicator = MinMaxIndicator;

export type DraftMainMinMaxIndicator = {
  value: number;
  opts: Omit<MainMinMaxIndicator, "angle">;
};
export type DraftInnerMinMaxIndicator = {
  value: number;
  opts: Omit<InnerMinMaxIndicator, "angle">;
};

//=============================================================================
// SETPOINT
//=============================================================================

type SetpointLabel = { text: string };
type Setpoint<TLabel extends SetpointLabel | undefined = SetpointLabel> = {
  angle: number;
  customColor?: string;
  opacity?: number;
  customShape?: string;
} & (TLabel extends SetpointLabel ? { label?: TLabel } : { label?: never });

export type MainSetpoint = Setpoint<SetpointLabel>;
export type InnerSetpoint = Setpoint<undefined>;

export type DraftMainSetpoint = {
  value: number;
  opts: Omit<MainSetpoint, "angle">;
};
export type DraftInnerSetpoint = {
  value: number;
  opts: Omit<InnerSetpoint, "angle">;
};
