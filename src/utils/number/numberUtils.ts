/**
 * Utility class for number-related operations and checks.
 */
export class NumberUtils {
  /**
   * Checks whether a value is numeric (either a finite number or a string representing a finite number).
   *
   * This function acts as a type guard, narrowing the type of `val` to `number` if it returns true.
   *
   * `Number()` converts booleans, `null` and blank strings to a number (`true` -> 1,
   * `false`/`null`/`""` -> 0). None of those represent a number, so they are rejected.
   *
   * @param value - The value to test.
   * @returns `true` if `val` is a finite number; otherwise `false`.
   */
  static isNumeric(value: unknown): value is number {
    if (typeof value === "boolean" || value === null) return false;
    if (typeof value === "string" && value.trim() === "") return false;
    return Number.isFinite(Number(value));
  }

  /**
   * Attempts to convert the given value to a number.
   * If the value is not numeric (per NumberUtils.isNumeric), returns undefined.
   *
   * @param {*} value - The value to convert.
   * @returns {(number|undefined)} The numeric value if conversion succeeded; otherwise undefined.
   */
  static tryToNumber(value: unknown): number | undefined {
    if (!NumberUtils.isNumeric(value)) return undefined;
    return typeof value === "number" ? value : Number(value);
  }

  /**
   * Rounds a value to the given number of decimals.
   *
   * `Math.round(-0.4)` is `-0`, which `Intl.NumberFormat` prints as "-0".
   * Adding `0` turns `-0` into `0`, so a value rounded to zero has no sign.
   *
   * @param value - The value to round.
   * @param precision - The number of decimals.
   * @returns The rounded value, never `-0`.
   */
  static roundToPrecision(value: number, precision: number): number {
    const factor = 10 ** precision;
    return Math.round(value * factor) / factor + 0;
  }

  /**
   * Converts a value to a number if possible, otherwise returns a provided default.
   *
   * @param value - The value to convert.
   * @param defaultValue - The number to return if `value` is not numeric.
   * @returns The numeric representation of `value` if it is numeric; otherwise `defaultValue`.
   */
  static toNumberOrDefault(value: unknown, defaultValue: number): number {
    return NumberUtils.tryToNumber(value) ?? defaultValue;
  }
}
