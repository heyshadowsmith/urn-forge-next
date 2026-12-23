import * as v from "valibot";
import * as rt from "./runtime.ts";
import { implementation } from "./core.implementation.ts";

/**
 * The value is one of the choices
 *
 * @intent States every value allowed, when the list is short and fixed
 * @see urn:urn-smith:core:rule:one-of-choices
 */
export const oneOfChoicesRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:one-of-choices",
  severity: "error",
  message: ["Must be one of ", { parameter: "choices" }],
  fix: ["Use one of ", { parameter: "choices" }],
};

/**
 * The value is the bound or more
 *
 * @intent States the lowest value allowed
 * @see urn:urn-smith:core:rule:at-least-bound
 */
export const atLeastBoundRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:at-least-bound",
  severity: "error",
  message: ["Must be at least ", { parameter: "bound" }],
  fix: ["Use ", { parameter: "bound" }, " or more"],
};

/**
 * The value is more than the bound
 *
 * @intent States a lower limit that the value never reaches
 * @see urn:urn-smith:core:rule:more-than-bound
 */
export const moreThanBoundRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:more-than-bound",
  severity: "error",
  message: ["Must be more than ", { parameter: "bound" }],
  fix: ["Use a number more than ", { parameter: "bound" }],
};

/**
 * The value is the bound or less
 *
 * @intent States the highest value allowed
 * @see urn:urn-smith:core:rule:at-most-bound
 */
export const atMostBoundRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:at-most-bound",
  severity: "error",
  message: ["Must be at most ", { parameter: "bound" }],
  fix: ["Use ", { parameter: "bound" }, " or less"],
};

/**
 * The value is less than the bound
 *
 * @intent States an upper limit that the value never reaches
 * @see urn:urn-smith:core:rule:less-than-bound
 */
export const lessThanBoundRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:less-than-bound",
  severity: "error",
  message: ["Must be less than ", { parameter: "bound" }],
  fix: ["Use a number less than ", { parameter: "bound" }],
};

/**
 * The value has at most the digits after the point
 *
 * @intent States whole numbers with 0, and amounts such as cents with 2
 * @see urn:urn-smith:core:rule:at-most-fraction-digits
 */
export const atMostFractionDigitsRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:at-most-fraction-digits",
  severity: "error",
  message: ["Must have at most ", { parameter: "digits" }, " digits after the point"],
  fix: ["Round the number to ", { parameter: "digits" }, " digits after the point"],
};

/**
 * The value is a whole number of times the factor
 *
 * @intent States steps, such as quantities sold in fives
 * @see urn:urn-smith:core:rule:multiple-of-factor
 */
export const multipleOfFactorRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:multiple-of-factor",
  severity: "error",
  message: ["Must be a multiple of ", { parameter: "factor" }],
  fix: ["Use a multiple of ", { parameter: "factor" }],
};

/**
 * The text has the count of code points or more
 *
 * @intent States the shortest text allowed
 * @see urn:urn-smith:core:rule:at-least-characters
 */
export const atLeastCharactersRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:at-least-characters",
  severity: "error",
  message: ["Must have at least ", { parameter: "count" }, " characters"],
  fix: ["Write at least ", { parameter: "count" }, " characters"],
};

/**
 * The text has the count of code points or fewer
 *
 * @intent States the longest text allowed
 * @see urn:urn-smith:core:rule:at-most-characters
 */
export const atMostCharactersRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:at-most-characters",
  severity: "error",
  message: ["Must have at most ", { parameter: "count" }, " characters"],
  fix: ["Shorten the text to ", { parameter: "count" }, " characters or fewer"],
};

/**
 * The whole text matches the regular expression, which the rule use writes as a literal
 *
 * @intent States the form of a text, the same way in every language
 * @see urn:urn-smith:core:rule:matches-pattern
 */
export const matchesPatternRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:matches-pattern",
  severity: "error",
  message: ["Must match ", { parameter: "pattern" }],
  fix: ["Change the text so that all of it matches ", { parameter: "pattern" }],
};

/**
 * The text has the standard format
 *
 * @intent States a date, a time, a UUID, an email address or a URI by its standard, not by a hand-written pattern
 * @see urn:urn-smith:core:rule:standard-format
 */
export const standardFormatRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:standard-format",
  severity: "error",
  message: ["Must be a ", { parameter: "format" }],
  fix: ["Write a valid ", { parameter: "format" }],
};

/**
 * The list has the count of items or more
 *
 * @intent States the fewest items allowed
 * @see urn:urn-smith:core:rule:at-least-items
 */
export const atLeastItemsRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:at-least-items",
  severity: "error",
  message: ["Must have at least ", { parameter: "count" }, " items"],
  fix: ["Add items until there are ", { parameter: "count" }, " or more"],
};

/**
 * The list has the count of items or fewer
 *
 * @intent States the most items allowed
 * @see urn:urn-smith:core:rule:at-most-items
 */
export const atMostItemsRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:at-most-items",
  severity: "error",
  message: ["Must have at most ", { parameter: "count" }, " items"],
  fix: ["Remove items until there are ", { parameter: "count" }, " or fewer"],
};

/**
 * No item of the list occurs two times
 *
 * @intent States a list that is a set
 * @see urn:urn-smith:core:rule:distinct-items
 */
export const distinctItemsRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:distinct-items",
  severity: "error",
  message: ["Must not have an item two times"],
  fix: ["Remove each item that repeats another"],
};

/**
 * The map has the count of entries or more
 *
 * @intent States the fewest entries allowed
 * @see urn:urn-smith:core:rule:at-least-entries
 */
export const atLeastEntriesRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:at-least-entries",
  severity: "error",
  message: ["Must have at least ", { parameter: "count" }, " entries"],
  fix: ["Add entries until there are ", { parameter: "count" }, " or more"],
};

/**
 * The map has the count of entries or fewer
 *
 * @intent States the most entries allowed
 * @see urn:urn-smith:core:rule:at-most-entries
 */
export const atMostEntriesRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:at-most-entries",
  severity: "error",
  message: ["Must have at most ", { parameter: "count" }, " entries"],
  fix: ["Remove entries until there are ", { parameter: "count" }, " or fewer"],
};

/**
 * The object has each of the properties
 *
 * @intent States which properties every value has; every other property may be absent
 * @see urn:urn-smith:core:rule:required-properties
 */
export const requiredPropertiesRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:required-properties",
  severity: "error",
  message: ["Must have ", { parameter: "properties" }],
  fix: ["Add each property of ", { parameter: "properties" }],
};

/**
 * The value has the kind that its type names
 *
 * @intent Names the problem of a value of the wrong kind, which the parse of each type refuses
 * @see urn:urn-smith:core:rule:value-fits-type
 */
export const valueFitsTypeRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:value-fits-type",
  severity: "error",
  message: ["Must be a value of its type"],
  fix: ["Use a value of the type"],
};

/**
 * The object has no key that its definition does not list
 *
 * @intent Names the problem of a key that the definition of an object does not list
 * @see urn:urn-smith:core:rule:known-key
 */
export const knownKeyRule: rt.Rule = {
  urn: "urn:urn-smith:core:rule:known-key",
  severity: "error",
  message: ["Must not be here"],
  fix: ["Remove the key"],
};

/**
 * A list whose items are values of t
 *
 * @intent Types every list that a core operation takes or gives
 * @see urn:urn-smith:core:definition:list-of
 */
export type ListOf<T> = T[] & v.Brand<"urn:urn-smith:core:definition:list-of">;

/**
 * A list whose items are values of t
 *
 * @intent Types every list that a core operation takes or gives
 * @see urn:urn-smith:core:definition:list-of
 */
export const listOfSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, ListOf<T>> =>
  rt.define<ListOf<T>>("urn:urn-smith:core:definition:list-of", rt.list(t));

/**
 * A map from strings to values of t
 *
 * @intent Types every map that a core operation takes
 * @see urn:urn-smith:core:definition:map-of
 */
export type MapOf<T> = { [key: string]: T } & v.Brand<"urn:urn-smith:core:definition:map-of">;

/**
 * A map from strings to values of t
 *
 * @intent Types every map that a core operation takes
 * @see urn:urn-smith:core:definition:map-of
 */
export const mapOfSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, MapOf<T>> =>
  rt.define<MapOf<T>>("urn:urn-smith:core:definition:map-of", rt.map(rt.string(), t));

/**
 * One value of t
 *
 * @intent Types the input of each operation that takes one value
 * @see urn:urn-smith:core:definition:one-value
 */
export type OneValueFields<T> = {
  value: T;
};

/**
 * One value of t
 *
 * @intent Types the input of each operation that takes one value
 * @see urn:urn-smith:core:definition:one-value
 */
export type OneValue<T> = OneValueFields<T> & v.Brand<"urn:urn-smith:core:definition:one-value">;

/**
 * One value of t
 *
 * @intent Types the input of each operation that takes one value
 * @see urn:urn-smith:core:definition:one-value
 */
export const oneValueSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, OneValue<T>> =>
  rt.define<OneValue<T>>("urn:urn-smith:core:definition:one-value", rt.object({ value: t }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value"] }));

/**
 * Two values of t, left and right
 *
 * @intent Types the input of each operation that takes two values of one type
 * @see urn:urn-smith:core:definition:pair
 */
export type PairFields<T> = {
  left: T;
  right: T;
};

/**
 * Two values of t, left and right
 *
 * @intent Types the input of each operation that takes two values of one type
 * @see urn:urn-smith:core:definition:pair
 */
export type Pair<T> = PairFields<T> & v.Brand<"urn:urn-smith:core:definition:pair">;

/**
 * Two values of t, left and right
 *
 * @intent Types the input of each operation that takes two values of one type
 * @see urn:urn-smith:core:definition:pair
 */
export const pairSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, Pair<T>> =>
  rt.define<Pair<T>>("urn:urn-smith:core:definition:pair", rt.object({ left: t, right: t }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["left", "right"] }));

/**
 * A condition, the value when it holds, and the value when it does not
 *
 * @intent Types the input of if
 * @see urn:urn-smith:core:definition:if-input
 */
export type IfInputFields<T> = {
  condition: boolean;
  then: T;
  else: T;
};

/**
 * A condition, the value when it holds, and the value when it does not
 *
 * @intent Types the input of if
 * @see urn:urn-smith:core:definition:if-input
 */
export type IfInput<T> = IfInputFields<T> & v.Brand<"urn:urn-smith:core:definition:if-input">;

/**
 * A condition, the value when it holds, and the value when it does not
 *
 * @intent Types the input of if
 * @see urn:urn-smith:core:definition:if-input
 */
export const ifInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, IfInput<T>> =>
  rt.define<IfInput<T>>("urn:urn-smith:core:definition:if-input", rt.object({ condition: rt.boolean(), then: t, else: t }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["condition", "then", "else"] }));

/**
 * How a result is rounded to its scale
 *
 * @intent Makes every rounding say which way it goes
 * @see urn:urn-smith:core:definition:rounding-mode
 */
export type RoundingMode = string & v.Brand<"urn:urn-smith:core:definition:rounding-mode">;

/**
 * How a result is rounded to its scale
 *
 * @intent Makes every rounding say which way it goes
 * @see urn:urn-smith:core:definition:rounding-mode
 */
export const RoundingModeSchema: v.GenericSchema<unknown, RoundingMode> = rt.define<RoundingMode>("urn:urn-smith:core:definition:rounding-mode", rt.string(), rt.ruleCheck(oneOfChoicesRule, oneOfChoicesCheck, { choices: ["down", "up", "floor", "ceiling", "half-up", "half-even"] }));

/**
 * The number of digits after the point of a rounded result, from 0 to 10000
 *
 * @intent Bounds the work of divide and square-root
 * @see urn:urn-smith:core:definition:result-scale
 */
export type ResultScale = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:result-scale">;

/**
 * The number of digits after the point of a rounded result, from 0 to 10000
 *
 * @intent Bounds the work of divide and square-root
 * @see urn:urn-smith:core:definition:result-scale
 */
export const ResultScaleSchema: v.GenericSchema<unknown, ResultScale> = rt.define<ResultScale>("urn:urn-smith:core:definition:result-scale", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("0") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("10000") }));

/**
 * A whole power, from 0 to 10000
 *
 * @intent Bounds the work of power
 * @see urn:urn-smith:core:definition:exponent
 */
export type Exponent = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:exponent">;

/**
 * A whole power, from 0 to 10000
 *
 * @intent Bounds the work of power
 * @see urn:urn-smith:core:definition:exponent
 */
export const ExponentSchema: v.GenericSchema<unknown, Exponent> = rt.define<Exponent>("urn:urn-smith:core:definition:exponent", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("0") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("10000") }));

/**
 * A dividend, a divisor, the scale of the result and its rounding mode
 *
 * @intent Types the input of divide
 * @see urn:urn-smith:core:definition:divide-input
 */
export type DivideInputFields = {
  dividend: rt.Decimal;
  divisor: rt.Decimal;
  scale: ResultScale;
  mode: RoundingMode;
};

/**
 * A dividend, a divisor, the scale of the result and its rounding mode
 *
 * @intent Types the input of divide
 * @see urn:urn-smith:core:definition:divide-input
 */
export type DivideInput = DivideInputFields & v.Brand<"urn:urn-smith:core:definition:divide-input">;

/**
 * A dividend, a divisor, the scale of the result and its rounding mode
 *
 * @intent Types the input of divide
 * @see urn:urn-smith:core:definition:divide-input
 */
export const DivideInputSchema: v.GenericSchema<unknown, DivideInput> = rt.define<DivideInput>("urn:urn-smith:core:definition:divide-input", rt.object({ dividend: rt.decimal(), divisor: rt.decimal(), scale: ResultScaleSchema, mode: RoundingModeSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["dividend", "divisor", "scale", "mode"] }));

/**
 * A value, the scale of the result and its rounding mode
 *
 * @intent Types the input of round and square-root
 * @see urn:urn-smith:core:definition:round-input
 */
export type RoundInputFields = {
  value: rt.Decimal;
  scale: ResultScale;
  mode: RoundingMode;
};

/**
 * A value, the scale of the result and its rounding mode
 *
 * @intent Types the input of round and square-root
 * @see urn:urn-smith:core:definition:round-input
 */
export type RoundInput = RoundInputFields & v.Brand<"urn:urn-smith:core:definition:round-input">;

/**
 * A value, the scale of the result and its rounding mode
 *
 * @intent Types the input of round and square-root
 * @see urn:urn-smith:core:definition:round-input
 */
export const RoundInputSchema: v.GenericSchema<unknown, RoundInput> = rt.define<RoundInput>("urn:urn-smith:core:definition:round-input", rt.object({ value: rt.decimal(), scale: ResultScaleSchema, mode: RoundingModeSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "scale", "mode"] }));

/**
 * A base and a whole exponent
 *
 * @intent Types the input of power
 * @see urn:urn-smith:core:definition:power-input
 */
export type PowerInputFields = {
  base: rt.Decimal;
  exponent: Exponent;
};

/**
 * A base and a whole exponent
 *
 * @intent Types the input of power
 * @see urn:urn-smith:core:definition:power-input
 */
export type PowerInput = PowerInputFields & v.Brand<"urn:urn-smith:core:definition:power-input">;

/**
 * A base and a whole exponent
 *
 * @intent Types the input of power
 * @see urn:urn-smith:core:definition:power-input
 */
export const PowerInputSchema: v.GenericSchema<unknown, PowerInput> = rt.define<PowerInput>("urn:urn-smith:core:definition:power-input", rt.object({ base: rt.decimal(), exponent: ExponentSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["base", "exponent"] }));

/**
 * An I-Regexp (RFC 9485) that a whole string must match. It is always a literal of the contract
 *
 * @intent Matches the same strings in every target, and never fails at run time for a bad pattern
 * @see urn:urn-smith:core:definition:regex
 */
export type Regex = string & v.Brand<"urn:urn-smith:core:definition:regex">;

/**
 * An I-Regexp (RFC 9485) that a whole string must match. It is always a literal of the contract
 *
 * @intent Matches the same strings in every target, and never fails at run time for a bad pattern
 * @see urn:urn-smith:core:definition:regex
 */
export const RegexSchema: v.GenericSchema<unknown, Regex> = rt.define<Regex>("urn:urn-smith:core:definition:regex", rt.string());

/**
 * The name of a standard text format
 *
 * @intent Names a format by its standard, not by a hand-written pattern
 * @see urn:urn-smith:core:definition:format-name
 */
export type FormatName = string & v.Brand<"urn:urn-smith:core:definition:format-name">;

/**
 * The name of a standard text format
 *
 * @intent Names a format by its standard, not by a hand-written pattern
 * @see urn:urn-smith:core:definition:format-name
 */
export const FormatNameSchema: v.GenericSchema<unknown, FormatName> = rt.define<FormatName>("urn:urn-smith:core:definition:format-name", rt.string(), rt.ruleCheck(oneOfChoicesRule, oneOfChoicesCheck, { choices: ["date", "date-time", "time", "uuid", "email", "uri"] }));

/**
 * One text
 *
 * @intent Types the input of each operation that takes one string
 * @see urn:urn-smith:core:definition:text-input
 */
export type TextInputFields = {
  text: string;
};

/**
 * One text
 *
 * @intent Types the input of each operation that takes one string
 * @see urn:urn-smith:core:definition:text-input
 */
export type TextInput = TextInputFields & v.Brand<"urn:urn-smith:core:definition:text-input">;

/**
 * One text
 *
 * @intent Types the input of each operation that takes one string
 * @see urn:urn-smith:core:definition:text-input
 */
export const TextInputSchema: v.GenericSchema<unknown, TextInput> = rt.define<TextInput>("urn:urn-smith:core:definition:text-input", rt.object({ text: rt.string() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["text"] }));

/**
 * A text and the positions where a part of it starts and ends
 *
 * @intent Types the input of slice
 * @see urn:urn-smith:core:definition:slice-input
 */
export type SliceInputFields = {
  text: string;
  from: rt.Decimal;
  to: rt.Decimal;
};

/**
 * A text and the positions where a part of it starts and ends
 *
 * @intent Types the input of slice
 * @see urn:urn-smith:core:definition:slice-input
 */
export type SliceInput = SliceInputFields & v.Brand<"urn:urn-smith:core:definition:slice-input">;

/**
 * A text and the positions where a part of it starts and ends
 *
 * @intent Types the input of slice
 * @see urn:urn-smith:core:definition:slice-input
 */
export const SliceInputSchema: v.GenericSchema<unknown, SliceInput> = rt.define<SliceInput>("urn:urn-smith:core:definition:slice-input", rt.object({ text: rt.string(), from: rt.decimal(), to: rt.decimal() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["text", "from", "to"] }));

/**
 * A text and the regular expression it must match
 *
 * @intent Types the input of matches
 * @see urn:urn-smith:core:definition:matches-input
 */
export type MatchesInputFields = {
  text: string;
  regex: Regex;
};

/**
 * A text and the regular expression it must match
 *
 * @intent Types the input of matches
 * @see urn:urn-smith:core:definition:matches-input
 */
export type MatchesInput = MatchesInputFields & v.Brand<"urn:urn-smith:core:definition:matches-input">;

/**
 * A text and the regular expression it must match
 *
 * @intent Types the input of matches
 * @see urn:urn-smith:core:definition:matches-input
 */
export const MatchesInputSchema: v.GenericSchema<unknown, MatchesInput> = rt.define<MatchesInput>("urn:urn-smith:core:definition:matches-input", rt.object({ text: rt.string(), regex: RegexSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["text", "regex"] }));

/**
 * A text and the format it must have
 *
 * @intent Types the input of has-format
 * @see urn:urn-smith:core:definition:has-format-input
 */
export type HasFormatInputFields = {
  text: string;
  format: FormatName;
};

/**
 * A text and the format it must have
 *
 * @intent Types the input of has-format
 * @see urn:urn-smith:core:definition:has-format-input
 */
export type HasFormatInput = HasFormatInputFields & v.Brand<"urn:urn-smith:core:definition:has-format-input">;

/**
 * A text and the format it must have
 *
 * @intent Types the input of has-format
 * @see urn:urn-smith:core:definition:has-format-input
 */
export const HasFormatInputSchema: v.GenericSchema<unknown, HasFormatInput> = rt.define<HasFormatInput>("urn:urn-smith:core:definition:has-format-input", rt.object({ text: rt.string(), format: FormatNameSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["text", "format"] }));

/**
 * A text and a part to look for in it
 *
 * @intent Types the input of starts-with, ends-with and contains-text
 * @see urn:urn-smith:core:definition:part-input
 */
export type PartInputFields = {
  text: string;
  part: string;
};

/**
 * A text and a part to look for in it
 *
 * @intent Types the input of starts-with, ends-with and contains-text
 * @see urn:urn-smith:core:definition:part-input
 */
export type PartInput = PartInputFields & v.Brand<"urn:urn-smith:core:definition:part-input">;

/**
 * A text and a part to look for in it
 *
 * @intent Types the input of starts-with, ends-with and contains-text
 * @see urn:urn-smith:core:definition:part-input
 */
export const PartInputSchema: v.GenericSchema<unknown, PartInput> = rt.define<PartInput>("urn:urn-smith:core:definition:part-input", rt.object({ text: rt.string(), part: rt.string() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["text", "part"] }));

/**
 * A list
 *
 * @intent Types the input of each operation that takes one list
 * @see urn:urn-smith:core:definition:list-input
 */
export type ListInputFields<T> = {
  list: ListOf<T>;
};

/**
 * A list
 *
 * @intent Types the input of each operation that takes one list
 * @see urn:urn-smith:core:definition:list-input
 */
export type ListInput<T> = ListInputFields<T> & v.Brand<"urn:urn-smith:core:definition:list-input">;

/**
 * A list
 *
 * @intent Types the input of each operation that takes one list
 * @see urn:urn-smith:core:definition:list-input
 */
export const listInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, ListInput<T>> =>
  rt.define<ListInput<T>>("urn:urn-smith:core:definition:list-input", rt.object({ list: listOfSchema(t) }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["list"] }));

/**
 * A list and the position of one item, from 0
 *
 * @intent Types the input of at
 * @see urn:urn-smith:core:definition:at-input
 */
export type AtInputFields<T> = {
  list: ListOf<T>;
  index: rt.Decimal;
};

/**
 * A list and the position of one item, from 0
 *
 * @intent Types the input of at
 * @see urn:urn-smith:core:definition:at-input
 */
export type AtInput<T> = AtInputFields<T> & v.Brand<"urn:urn-smith:core:definition:at-input">;

/**
 * A list and the position of one item, from 0
 *
 * @intent Types the input of at
 * @see urn:urn-smith:core:definition:at-input
 */
export const atInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, AtInput<T>> =>
  rt.define<AtInput<T>>("urn:urn-smith:core:definition:at-input", rt.object({ list: listOfSchema(t), index: rt.decimal() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["list", "index"] }));

/**
 * A list and one more item
 *
 * @intent Types the input of append
 * @see urn:urn-smith:core:definition:append-input
 */
export type AppendInputFields<T> = {
  list: ListOf<T>;
  item: T;
};

/**
 * A list and one more item
 *
 * @intent Types the input of append
 * @see urn:urn-smith:core:definition:append-input
 */
export type AppendInput<T> = AppendInputFields<T> & v.Brand<"urn:urn-smith:core:definition:append-input">;

/**
 * A list and one more item
 *
 * @intent Types the input of append
 * @see urn:urn-smith:core:definition:append-input
 */
export const appendInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, AppendInput<T>> =>
  rt.define<AppendInput<T>>("urn:urn-smith:core:definition:append-input", rt.object({ list: listOfSchema(t), item: t }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["list", "item"] }));

/**
 * A list and a value to look for in it
 *
 * @intent Types the input of contains-item
 * @see urn:urn-smith:core:definition:item-input
 */
export type ItemInputFields<T> = {
  list: ListOf<T>;
  item: T;
};

/**
 * A list and a value to look for in it
 *
 * @intent Types the input of contains-item
 * @see urn:urn-smith:core:definition:item-input
 */
export type ItemInput<T> = ItemInputFields<T> & v.Brand<"urn:urn-smith:core:definition:item-input">;

/**
 * A list and a value to look for in it
 *
 * @intent Types the input of contains-item
 * @see urn:urn-smith:core:definition:item-input
 */
export const itemInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, ItemInput<T>> =>
  rt.define<ItemInput<T>>("urn:urn-smith:core:definition:item-input", rt.object({ list: listOfSchema(t), item: t }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["list", "item"] }));

/**
 * A list, a start value, and a step that gives the next total from the total so far and an item
 *
 * @intent Types the input of reduce
 * @see urn:urn-smith:core:definition:reduce-input
 */
export type ReduceInputFields<T, A> = {
  list: ListOf<T>;
  start: A;
  step: (input: { total: A; item: T }) => A;
};

/**
 * A list, a start value, and a step that gives the next total from the total so far and an item
 *
 * @intent Types the input of reduce
 * @see urn:urn-smith:core:definition:reduce-input
 */
export type ReduceInput<T, A> = ReduceInputFields<T, A> & v.Brand<"urn:urn-smith:core:definition:reduce-input">;

/**
 * A list, a start value, and a step that gives the next total from the total so far and an item
 *
 * @intent Types the input of reduce
 * @see urn:urn-smith:core:definition:reduce-input
 */
export const reduceInputSchema = <T, A>(t: v.GenericSchema<unknown, T>, a: v.GenericSchema<unknown, A>): v.GenericSchema<unknown, ReduceInput<T, A>> =>
  rt.define<ReduceInput<T, A>>("urn:urn-smith:core:definition:reduce-input", rt.object({ list: listOfSchema(t), start: a, step: rt.fn() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["list", "start", "step"] }));

/**
 * A list and a test of each item
 *
 * @intent Types the input of all, exists, count and filter
 * @see urn:urn-smith:core:definition:test-input
 */
export type TestInputFields<T> = {
  list: ListOf<T>;
  holds: (input: { item: T }) => boolean;
};

/**
 * A list and a test of each item
 *
 * @intent Types the input of all, exists, count and filter
 * @see urn:urn-smith:core:definition:test-input
 */
export type TestInput<T> = TestInputFields<T> & v.Brand<"urn:urn-smith:core:definition:test-input">;

/**
 * A list and a test of each item
 *
 * @intent Types the input of all, exists, count and filter
 * @see urn:urn-smith:core:definition:test-input
 */
export const testInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, TestInput<T>> =>
  rt.define<TestInput<T>>("urn:urn-smith:core:definition:test-input", rt.object({ list: listOfSchema(t), holds: rt.fn() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["list", "holds"] }));

/**
 * A list and the number that each item adds
 *
 * @intent Types the input of sum
 * @see urn:urn-smith:core:definition:sum-input
 */
export type SumInputFields<T> = {
  list: ListOf<T>;
  of: (input: { item: T }) => rt.Decimal;
};

/**
 * A list and the number that each item adds
 *
 * @intent Types the input of sum
 * @see urn:urn-smith:core:definition:sum-input
 */
export type SumInput<T> = SumInputFields<T> & v.Brand<"urn:urn-smith:core:definition:sum-input">;

/**
 * A list and the number that each item adds
 *
 * @intent Types the input of sum
 * @see urn:urn-smith:core:definition:sum-input
 */
export const sumInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, SumInput<T>> =>
  rt.define<SumInput<T>>("urn:urn-smith:core:definition:sum-input", rt.object({ list: listOfSchema(t), of: rt.fn() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["list", "of"] }));

/**
 * A list and the value that each item becomes
 *
 * @intent Types the input of transform
 * @see urn:urn-smith:core:definition:transform-input
 */
export type TransformInputFields<T, U> = {
  list: ListOf<T>;
  gives: (input: { item: T }) => U;
};

/**
 * A list and the value that each item becomes
 *
 * @intent Types the input of transform
 * @see urn:urn-smith:core:definition:transform-input
 */
export type TransformInput<T, U> = TransformInputFields<T, U> & v.Brand<"urn:urn-smith:core:definition:transform-input">;

/**
 * A list and the value that each item becomes
 *
 * @intent Types the input of transform
 * @see urn:urn-smith:core:definition:transform-input
 */
export const transformInputSchema = <T, U>(t: v.GenericSchema<unknown, T>, _u: v.GenericSchema<unknown, U>): v.GenericSchema<unknown, TransformInput<T, U>> =>
  rt.define<TransformInput<T, U>>("urn:urn-smith:core:definition:transform-input", rt.object({ list: listOfSchema(t), gives: rt.fn() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["list", "gives"] }));

/**
 * A root value, the names of the properties that hold its children, and the names of those that hold a map of children
 *
 * @intent Types the input of descendants
 * @see urn:urn-smith:core:definition:descendants-input
 */
export type DescendantsInputFields<T> = {
  root: T;
  children: ListOf<string>;
  maps?: ListOf<string>;
};

/**
 * A root value, the names of the properties that hold its children, and the names of those that hold a map of children
 *
 * @intent Types the input of descendants
 * @see urn:urn-smith:core:definition:descendants-input
 */
export type DescendantsInput<T> = DescendantsInputFields<T> & v.Brand<"urn:urn-smith:core:definition:descendants-input">;

/**
 * A root value, the names of the properties that hold its children, and the names of those that hold a map of children
 *
 * @intent Types the input of descendants
 * @see urn:urn-smith:core:definition:descendants-input
 */
export const descendantsInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, DescendantsInput<T>> =>
  rt.define<DescendantsInput<T>>("urn:urn-smith:core:definition:descendants-input", rt.object({ root: t, children: listOfSchema(rt.string()), maps: listOfSchema(rt.string()) }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["root", "children"] }));

/**
 * A pair of keys that a chain of links joins
 *
 * @intent Types each pair that reaches gives
 * @see urn:urn-smith:core:definition:link
 */
export type LinkFields<K extends rt.Decimal | string> = {
  from: K;
  to: K;
};

/**
 * A pair of keys that a chain of links joins
 *
 * @intent Types each pair that reaches gives
 * @see urn:urn-smith:core:definition:link
 */
export type Link<K extends rt.Decimal | string> = LinkFields<K> & v.Brand<"urn:urn-smith:core:definition:link">;

/**
 * A pair of keys that a chain of links joins
 *
 * @intent Types each pair that reaches gives
 * @see urn:urn-smith:core:definition:link
 */
export const linkSchema = <K extends rt.Decimal | string>(k: v.GenericSchema<unknown, K>): v.GenericSchema<unknown, Link<K>> =>
  rt.define<Link<K>>("urn:urn-smith:core:definition:link", rt.object({ from: k, to: k }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["from", "to"] }));

/**
 * A list of links, and the key that each link starts from and goes to
 *
 * @intent Types the input of reaches
 * @see urn:urn-smith:core:definition:reaches-input
 */
export type ReachesInputFields<T, K extends rt.Decimal | string> = {
  links: ListOf<T>;
  from: (input: { item: T }) => K;
  to: (input: { item: T }) => K;
};

/**
 * A list of links, and the key that each link starts from and goes to
 *
 * @intent Types the input of reaches
 * @see urn:urn-smith:core:definition:reaches-input
 */
export type ReachesInput<T, K extends rt.Decimal | string> = ReachesInputFields<T, K> & v.Brand<"urn:urn-smith:core:definition:reaches-input">;

/**
 * A list of links, and the key that each link starts from and goes to
 *
 * @intent Types the input of reaches
 * @see urn:urn-smith:core:definition:reaches-input
 */
export const reachesInputSchema = <T, K extends rt.Decimal | string>(t: v.GenericSchema<unknown, T>, _k: v.GenericSchema<unknown, K>): v.GenericSchema<unknown, ReachesInput<T, K>> =>
  rt.define<ReachesInput<T, K>>("urn:urn-smith:core:definition:reaches-input", rt.object({ links: listOfSchema(t), from: rt.fn(), to: rt.fn() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["links", "from", "to"] }));

/**
 * A map
 *
 * @intent Types the input of entries
 * @see urn:urn-smith:core:definition:map-input
 */
export type MapInputFields<T> = {
  map: MapOf<T>;
};

/**
 * A map
 *
 * @intent Types the input of entries
 * @see urn:urn-smith:core:definition:map-input
 */
export type MapInput<T> = MapInputFields<T> & v.Brand<"urn:urn-smith:core:definition:map-input">;

/**
 * A map
 *
 * @intent Types the input of entries
 * @see urn:urn-smith:core:definition:map-input
 */
export const mapInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, MapInput<T>> =>
  rt.define<MapInput<T>>("urn:urn-smith:core:definition:map-input", rt.object({ map: mapOfSchema(t) }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["map"] }));

/**
 * One key of a map with its value
 *
 * @intent Types each item that entries gives
 * @see urn:urn-smith:core:definition:entry
 */
export type EntryFields<T> = {
  key: string;
  value: T;
};

/**
 * One key of a map with its value
 *
 * @intent Types each item that entries gives
 * @see urn:urn-smith:core:definition:entry
 */
export type Entry<T> = EntryFields<T> & v.Brand<"urn:urn-smith:core:definition:entry">;

/**
 * One key of a map with its value
 *
 * @intent Types each item that entries gives
 * @see urn:urn-smith:core:definition:entry
 */
export const entrySchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, Entry<T>> =>
  rt.define<Entry<T>>("urn:urn-smith:core:definition:entry", rt.object({ key: rt.string(), value: t }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["key", "value"] }));

/**
 * A map and a key
 *
 * @intent Types the input of has-key and get
 * @see urn:urn-smith:core:definition:key-input
 */
export type KeyInputFields<T> = {
  map: MapOf<T>;
  key: string;
};

/**
 * A map and a key
 *
 * @intent Types the input of has-key and get
 * @see urn:urn-smith:core:definition:key-input
 */
export type KeyInput<T> = KeyInputFields<T> & v.Brand<"urn:urn-smith:core:definition:key-input">;

/**
 * A map and a key
 *
 * @intent Types the input of has-key and get
 * @see urn:urn-smith:core:definition:key-input
 */
export const keyInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, KeyInput<T>> =>
  rt.define<KeyInput<T>>("urn:urn-smith:core:definition:key-input", rt.object({ map: mapOfSchema(t), key: rt.string() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["map", "key"] }));

/**
 * The seconds of a timestamp, to the nanosecond
 *
 * @intent Keeps a timestamp between 0001-01-01T00:00:00Z and 9999-12-31T23:59:59.999999999Z
 * @see urn:urn-smith:core:definition:timestamp-seconds
 */
export type TimestampSeconds = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:timestamp-seconds">;

/**
 * The seconds of a timestamp, to the nanosecond
 *
 * @intent Keeps a timestamp between 0001-01-01T00:00:00Z and 9999-12-31T23:59:59.999999999Z
 * @see urn:urn-smith:core:definition:timestamp-seconds
 */
export const TimestampSecondsSchema: v.GenericSchema<unknown, TimestampSeconds> = rt.define<TimestampSeconds>("urn:urn-smith:core:definition:timestamp-seconds", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("9") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("-62135596800") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("253402300799.999999999") }));

/**
 * An instant, as exact seconds since 1970-01-01T00:00:00Z, from year 1 to year 9999
 *
 * @intent Compares and adds instants exactly, whatever offset their text had
 * @see urn:urn-smith:core:definition:timestamp
 */
export type TimestampFields = {
  seconds: TimestampSeconds;
};

/**
 * An instant, as exact seconds since 1970-01-01T00:00:00Z, from year 1 to year 9999
 *
 * @intent Compares and adds instants exactly, whatever offset their text had
 * @see urn:urn-smith:core:definition:timestamp
 */
export type Timestamp = TimestampFields & v.Brand<"urn:urn-smith:core:definition:timestamp">;

/**
 * An instant, as exact seconds since 1970-01-01T00:00:00Z, from year 1 to year 9999
 *
 * @intent Compares and adds instants exactly, whatever offset their text had
 * @see urn:urn-smith:core:definition:timestamp
 */
export const TimestampSchema: v.GenericSchema<unknown, Timestamp> = rt.define<Timestamp>("urn:urn-smith:core:definition:timestamp", rt.object({ seconds: TimestampSecondsSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["seconds"] }));

/**
 * The seconds of a duration, to the nanosecond
 *
 * @intent Keeps a duration within CEL's range
 * @see urn:urn-smith:core:definition:duration-seconds
 */
export type DurationSeconds = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:duration-seconds">;

/**
 * The seconds of a duration, to the nanosecond
 *
 * @intent Keeps a duration within CEL's range
 * @see urn:urn-smith:core:definition:duration-seconds
 */
export const DurationSecondsSchema: v.GenericSchema<unknown, DurationSeconds> = rt.define<DurationSeconds>("urn:urn-smith:core:definition:duration-seconds", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("9") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("-315576000000") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("315576000000") }));

/**
 * A length of time, as exact seconds, at most about 10000 years either way
 *
 * @intent Adds to and subtracts from timestamps exactly
 * @see urn:urn-smith:core:definition:duration
 */
export type DurationFields = {
  seconds: DurationSeconds;
};

/**
 * A length of time, as exact seconds, at most about 10000 years either way
 *
 * @intent Adds to and subtracts from timestamps exactly
 * @see urn:urn-smith:core:definition:duration
 */
export type Duration = DurationFields & v.Brand<"urn:urn-smith:core:definition:duration">;

/**
 * A length of time, as exact seconds, at most about 10000 years either way
 *
 * @intent Adds to and subtracts from timestamps exactly
 * @see urn:urn-smith:core:definition:duration
 */
export const DurationSchema: v.GenericSchema<unknown, Duration> = rt.define<Duration>("urn:urn-smith:core:definition:duration", rt.object({ seconds: DurationSecondsSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["seconds"] }));

/**
 * An IANA time zone name, such as Europe/Paris, or a fixed offset, such as +02:00
 *
 * @intent Names the place whose calendar and clock a time is read in
 * @see urn:urn-smith:core:definition:zone
 */
export type Zone = string & v.Brand<"urn:urn-smith:core:definition:zone">;

/**
 * An IANA time zone name, such as Europe/Paris, or a fixed offset, such as +02:00
 *
 * @intent Names the place whose calendar and clock a time is read in
 * @see urn:urn-smith:core:definition:zone
 */
export const ZoneSchema: v.GenericSchema<unknown, Zone> = rt.define<Zone>("urn:urn-smith:core:definition:zone", rt.string());

/**
 * A date text and the zone whose day it is
 *
 * @intent Types the input of date
 * @see urn:urn-smith:core:definition:date-input
 */
export type DateInputFields = {
  text: string;
  zone: Zone;
};

/**
 * A date text and the zone whose day it is
 *
 * @intent Types the input of date
 * @see urn:urn-smith:core:definition:date-input
 */
export type DateInput = DateInputFields & v.Brand<"urn:urn-smith:core:definition:date-input">;

/**
 * A date text and the zone whose day it is
 *
 * @intent Types the input of date
 * @see urn:urn-smith:core:definition:date-input
 */
export const DateInputSchema: v.GenericSchema<unknown, DateInput> = rt.define<DateInput>("urn:urn-smith:core:definition:date-input", rt.object({ text: rt.string(), zone: ZoneSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["text", "zone"] }));

/**
 * A timestamp and the zone to read it in
 *
 * @intent Types the input of parts and format-time
 * @see urn:urn-smith:core:definition:zoned-time
 */
export type ZonedTimeFields = {
  at: Timestamp;
  zone: Zone;
};

/**
 * A timestamp and the zone to read it in
 *
 * @intent Types the input of parts and format-time
 * @see urn:urn-smith:core:definition:zoned-time
 */
export type ZonedTime = ZonedTimeFields & v.Brand<"urn:urn-smith:core:definition:zoned-time">;

/**
 * A timestamp and the zone to read it in
 *
 * @intent Types the input of parts and format-time
 * @see urn:urn-smith:core:definition:zoned-time
 */
export const ZonedTimeSchema: v.GenericSchema<unknown, ZonedTime> = rt.define<ZonedTime>("urn:urn-smith:core:definition:zoned-time", rt.object({ at: TimestampSchema, zone: ZoneSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["at", "zone"] }));

/**
 * A year from 1 to 9999
 *
 * @intent Bounds the year of a time
 * @see urn:urn-smith:core:definition:year
 */
export type Year = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:year">;

/**
 * A year from 1 to 9999
 *
 * @intent Bounds the year of a time
 * @see urn:urn-smith:core:definition:year
 */
export const YearSchema: v.GenericSchema<unknown, Year> = rt.define<Year>("urn:urn-smith:core:definition:year", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("1") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("9999") }));

/**
 * A month from 1 for January to 12 for December
 *
 * @intent Numbers months from 1, as people do
 * @see urn:urn-smith:core:definition:month
 */
export type Month = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:month">;

/**
 * A month from 1 for January to 12 for December
 *
 * @intent Numbers months from 1, as people do
 * @see urn:urn-smith:core:definition:month
 */
export const MonthSchema: v.GenericSchema<unknown, Month> = rt.define<Month>("urn:urn-smith:core:definition:month", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("1") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("12") }));

/**
 * A day of the month from 1 to 31
 *
 * @intent Bounds the day of a time
 * @see urn:urn-smith:core:definition:day
 */
export type Day = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:day">;

/**
 * A day of the month from 1 to 31
 *
 * @intent Bounds the day of a time
 * @see urn:urn-smith:core:definition:day
 */
export const DaySchema: v.GenericSchema<unknown, Day> = rt.define<Day>("urn:urn-smith:core:definition:day", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("1") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("31") }));

/**
 * An hour from 0 to 23
 *
 * @intent Bounds the hour of a time
 * @see urn:urn-smith:core:definition:hour
 */
export type Hour = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:hour">;

/**
 * An hour from 0 to 23
 *
 * @intent Bounds the hour of a time
 * @see urn:urn-smith:core:definition:hour
 */
export const HourSchema: v.GenericSchema<unknown, Hour> = rt.define<Hour>("urn:urn-smith:core:definition:hour", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("0") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("23") }));

/**
 * A minute from 0 to 59
 *
 * @intent Bounds the minute of a time
 * @see urn:urn-smith:core:definition:minute
 */
export type Minute = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:minute">;

/**
 * A minute from 0 to 59
 *
 * @intent Bounds the minute of a time
 * @see urn:urn-smith:core:definition:minute
 */
export const MinuteSchema: v.GenericSchema<unknown, Minute> = rt.define<Minute>("urn:urn-smith:core:definition:minute", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("0") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("59") }));

/**
 * A second from 0 to less than 60, to the nanosecond
 *
 * @intent Bounds the second of a time, with no leap second
 * @see urn:urn-smith:core:definition:second
 */
export type Second = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:second">;

/**
 * A second from 0 to less than 60, to the nanosecond
 *
 * @intent Bounds the second of a time, with no leap second
 * @see urn:urn-smith:core:definition:second
 */
export const SecondSchema: v.GenericSchema<unknown, Second> = rt.define<Second>("urn:urn-smith:core:definition:second", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("9") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("0") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("59.999999999") }));

/**
 * A day of the week from 1 for Monday to 7 for Sunday
 *
 * @intent Numbers weekdays as ISO 8601 does
 * @see urn:urn-smith:core:definition:weekday
 */
export type Weekday = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:weekday">;

/**
 * A day of the week from 1 for Monday to 7 for Sunday
 *
 * @intent Numbers weekdays as ISO 8601 does
 * @see urn:urn-smith:core:definition:weekday
 */
export const WeekdaySchema: v.GenericSchema<unknown, Weekday> = rt.define<Weekday>("urn:urn-smith:core:definition:weekday", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("1") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("7") }));

/**
 * A day of the year from 1 to 366
 *
 * @intent Bounds the day of the year of a time
 * @see urn:urn-smith:core:definition:day-of-year
 */
export type DayOfYear = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:day-of-year">;

/**
 * A day of the year from 1 to 366
 *
 * @intent Bounds the day of the year of a time
 * @see urn:urn-smith:core:definition:day-of-year
 */
export const DayOfYearSchema: v.GenericSchema<unknown, DayOfYear> = rt.define<DayOfYear>("urn:urn-smith:core:definition:day-of-year", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("1") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck, { bound: rt.Decimal.of("366") }));

/**
 * The calendar date and clock time of an instant in a zone
 *
 * @intent Reads and builds calendar dates without a library of each target
 * @see urn:urn-smith:core:definition:time-parts
 */
export type TimePartsFields = {
  year: Year;
  month: Month;
  day: Day;
  hour: Hour;
  minute: Minute;
  second: Second;
  weekday: Weekday;
  "day-of-year": DayOfYear;
};

/**
 * The calendar date and clock time of an instant in a zone
 *
 * @intent Reads and builds calendar dates without a library of each target
 * @see urn:urn-smith:core:definition:time-parts
 */
export type TimeParts = TimePartsFields & v.Brand<"urn:urn-smith:core:definition:time-parts">;

/**
 * The calendar date and clock time of an instant in a zone
 *
 * @intent Reads and builds calendar dates without a library of each target
 * @see urn:urn-smith:core:definition:time-parts
 */
export const TimePartsSchema: v.GenericSchema<unknown, TimeParts> = rt.define<TimeParts>("urn:urn-smith:core:definition:time-parts", rt.object({ year: YearSchema, month: MonthSchema, day: DaySchema, hour: HourSchema, minute: MinuteSchema, second: SecondSchema, weekday: WeekdaySchema, "day-of-year": DayOfYearSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["year", "month", "day", "hour", "minute", "second", "weekday", "day-of-year"] }));

/**
 * The calendar date and clock time of an instant, and the zone they are in
 *
 * @intent Types the input of from-parts
 * @see urn:urn-smith:core:definition:from-parts-input
 */
export type FromPartsInputFields = {
  parts: TimeParts;
  zone: Zone;
};

/**
 * The calendar date and clock time of an instant, and the zone they are in
 *
 * @intent Types the input of from-parts
 * @see urn:urn-smith:core:definition:from-parts-input
 */
export type FromPartsInput = FromPartsInputFields & v.Brand<"urn:urn-smith:core:definition:from-parts-input">;

/**
 * The calendar date and clock time of an instant, and the zone they are in
 *
 * @intent Types the input of from-parts
 * @see urn:urn-smith:core:definition:from-parts-input
 */
export const FromPartsInputSchema: v.GenericSchema<unknown, FromPartsInput> = rt.define<FromPartsInput>("urn:urn-smith:core:definition:from-parts-input", rt.object({ parts: TimePartsSchema, zone: ZoneSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["parts", "zone"] }));

/**
 * A timestamp and a duration
 *
 * @intent Types the input of later
 * @see urn:urn-smith:core:definition:shift-input
 */
export type ShiftInputFields = {
  at: Timestamp;
  by: Duration;
};

/**
 * A timestamp and a duration
 *
 * @intent Types the input of later
 * @see urn:urn-smith:core:definition:shift-input
 */
export type ShiftInput = ShiftInputFields & v.Brand<"urn:urn-smith:core:definition:shift-input">;

/**
 * A timestamp and a duration
 *
 * @intent Types the input of later
 * @see urn:urn-smith:core:definition:shift-input
 */
export const ShiftInputSchema: v.GenericSchema<unknown, ShiftInput> = rt.define<ShiftInput>("urn:urn-smith:core:definition:shift-input", rt.object({ at: TimestampSchema, by: DurationSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["at", "by"] }));

/**
 * Two timestamps, the start and the end
 *
 * @intent Types the input of between
 * @see urn:urn-smith:core:definition:timestamps
 */
export type TimestampsFields = {
  start: Timestamp;
  end: Timestamp;
};

/**
 * Two timestamps, the start and the end
 *
 * @intent Types the input of between
 * @see urn:urn-smith:core:definition:timestamps
 */
export type Timestamps = TimestampsFields & v.Brand<"urn:urn-smith:core:definition:timestamps">;

/**
 * Two timestamps, the start and the end
 *
 * @intent Types the input of between
 * @see urn:urn-smith:core:definition:timestamps
 */
export const TimestampsSchema: v.GenericSchema<unknown, Timestamps> = rt.define<Timestamps>("urn:urn-smith:core:definition:timestamps", rt.object({ start: TimestampSchema, end: TimestampSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["start", "end"] }));

/**
 * How far slice has read, and the part it has kept so far
 *
 * @intent Carries the state of slice from one code point to the next
 * @see urn:urn-smith:core:definition:slice-state
 */
export type SliceStateFields = {
  position: rt.Decimal;
  built: string;
};

/**
 * How far slice has read, and the part it has kept so far
 *
 * @intent Carries the state of slice from one code point to the next
 * @see urn:urn-smith:core:definition:slice-state
 */
export type SliceState = SliceStateFields & v.Brand<"urn:urn-smith:core:definition:slice-state">;

/**
 * How far slice has read, and the part it has kept so far
 *
 * @intent Carries the state of slice from one code point to the next
 * @see urn:urn-smith:core:definition:slice-state
 */
export const SliceStateSchema: v.GenericSchema<unknown, SliceState> = rt.define<SliceState>("urn:urn-smith:core:definition:slice-state", rt.object({ position: rt.decimal(), built: rt.string() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["position", "built"] }));

/**
 * Why the evaluation fails
 *
 * @intent Types the input of fail
 * @see urn:urn-smith:core:definition:fail-input
 */
export type FailInputFields = {
  because: string;
};

/**
 * Why the evaluation fails
 *
 * @intent Types the input of fail
 * @see urn:urn-smith:core:definition:fail-input
 */
export type FailInput = FailInputFields & v.Brand<"urn:urn-smith:core:definition:fail-input">;

/**
 * Why the evaluation fails
 *
 * @intent Types the input of fail
 * @see urn:urn-smith:core:definition:fail-input
 */
export const FailInputSchema: v.GenericSchema<unknown, FailInput> = rt.define<FailInput>("urn:urn-smith:core:definition:fail-input", rt.object({ because: rt.string() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["because"] }));

/**
 * A number that a value is compared with
 *
 * @intent Types the bound of each bound rule
 * @see urn:urn-smith:core:definition:bound
 */
export type Bound = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:bound">;

/**
 * A number that a value is compared with
 *
 * @intent Types the bound of each bound rule
 * @see urn:urn-smith:core:definition:bound
 */
export const BoundSchema: v.GenericSchema<unknown, Bound> = rt.define<Bound>("urn:urn-smith:core:definition:bound", rt.decimal());

/**
 * A number of characters, items or entries, 0 or more
 *
 * @intent Types the count of each size rule
 * @see urn:urn-smith:core:definition:count
 */
export type Count = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:count">;

/**
 * A number of characters, items or entries, 0 or more
 *
 * @intent Types the count of each size rule
 * @see urn:urn-smith:core:definition:count
 */
export const CountSchema: v.GenericSchema<unknown, Count> = rt.define<Count>("urn:urn-smith:core:definition:count", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("0") }));

/**
 * A number of digits after the point, 0 or more
 *
 * @intent Types the digits of scale
 * @see urn:urn-smith:core:definition:digits
 */
export type Digits = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:digits">;

/**
 * A number of digits after the point, 0 or more
 *
 * @intent Types the digits of scale
 * @see urn:urn-smith:core:definition:digits
 */
export const DigitsSchema: v.GenericSchema<unknown, Digits> = rt.define<Digits>("urn:urn-smith:core:definition:digits", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck, { bound: rt.Decimal.of("0") }));

/**
 * A number that a value is a multiple of, more than 0
 *
 * @intent Types the factor of multiple-of
 * @see urn:urn-smith:core:definition:factor
 */
export type Factor = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:factor">;

/**
 * A number that a value is a multiple of, more than 0
 *
 * @intent Types the factor of multiple-of
 * @see urn:urn-smith:core:definition:factor
 */
export const FactorSchema: v.GenericSchema<unknown, Factor> = rt.define<Factor>("urn:urn-smith:core:definition:factor", rt.decimal(), rt.ruleCheck(moreThanBoundRule, moreThanBoundCheck, { bound: rt.Decimal.of("0") }));

/**
 * The values that are allowed, each once
 *
 * @intent Types the choices of enum, all of the kind of the value
 * @see urn:urn-smith:core:definition:choices
 */
export type Choices<T extends boolean | rt.Decimal | string> = T[] & v.Brand<"urn:urn-smith:core:definition:choices">;

/**
 * The values that are allowed, each once
 *
 * @intent Types the choices of enum, all of the kind of the value
 * @see urn:urn-smith:core:definition:choices
 */
export const choicesSchema = <T extends boolean | rt.Decimal | string>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, Choices<T>> =>
  rt.define<Choices<T>>("urn:urn-smith:core:definition:choices", rt.list(t), rt.ruleCheck(atLeastItemsRule, atLeastItemsCheck, { count: rt.Decimal.of("1") }), rt.ruleCheck(distinctItemsRule, distinctItemsCheck, {}));

/**
 * The names of properties of an object, each once
 *
 * @intent Types the properties of required
 * @see urn:urn-smith:core:definition:property-names
 */
export type PropertyNames = string[] & v.Brand<"urn:urn-smith:core:definition:property-names">;

/**
 * The names of properties of an object, each once
 *
 * @intent Types the properties of required
 * @see urn:urn-smith:core:definition:property-names
 */
export const PropertyNamesSchema: v.GenericSchema<unknown, PropertyNames> = rt.define<PropertyNames>("urn:urn-smith:core:definition:property-names", rt.list(rt.string()), rt.ruleCheck(atLeastItemsRule, atLeastItemsCheck, { count: rt.Decimal.of("1") }), rt.ruleCheck(distinctItemsRule, distinctItemsCheck, {}));

/**
 * A value and the choices it must be one of
 *
 * @intent Types the input of the check of one-of-choices
 * @see urn:urn-smith:core:definition:enum-input
 */
export type EnumInputFields<T extends boolean | rt.Decimal | string> = {
  value: T;
  choices: Choices<T>;
};

/**
 * A value and the choices it must be one of
 *
 * @intent Types the input of the check of one-of-choices
 * @see urn:urn-smith:core:definition:enum-input
 */
export type EnumInput<T extends boolean | rt.Decimal | string> = EnumInputFields<T> & v.Brand<"urn:urn-smith:core:definition:enum-input">;

/**
 * A value and the choices it must be one of
 *
 * @intent Types the input of the check of one-of-choices
 * @see urn:urn-smith:core:definition:enum-input
 */
export const enumInputSchema = <T extends boolean | rt.Decimal | string>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, EnumInput<T>> =>
  rt.define<EnumInput<T>>("urn:urn-smith:core:definition:enum-input", rt.object({ value: t, choices: choicesSchema(t) }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "choices"] }));

/**
 * A decimal and the bound it is compared with
 *
 * @intent Types the input of the checks of the four bound rules
 * @see urn:urn-smith:core:definition:bound-input
 */
export type BoundInputFields = {
  value: rt.Decimal;
  bound: Bound;
};

/**
 * A decimal and the bound it is compared with
 *
 * @intent Types the input of the checks of the four bound rules
 * @see urn:urn-smith:core:definition:bound-input
 */
export type BoundInput = BoundInputFields & v.Brand<"urn:urn-smith:core:definition:bound-input">;

/**
 * A decimal and the bound it is compared with
 *
 * @intent Types the input of the checks of the four bound rules
 * @see urn:urn-smith:core:definition:bound-input
 */
export const BoundInputSchema: v.GenericSchema<unknown, BoundInput> = rt.define<BoundInput>("urn:urn-smith:core:definition:bound-input", rt.object({ value: rt.decimal(), bound: BoundSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "bound"] }));

/**
 * A decimal and the most digits it may have after the point
 *
 * @intent Types the input of the check of at-most-fraction-digits
 * @see urn:urn-smith:core:definition:scale-input
 */
export type ScaleInputFields = {
  value: rt.Decimal;
  digits: Digits;
};

/**
 * A decimal and the most digits it may have after the point
 *
 * @intent Types the input of the check of at-most-fraction-digits
 * @see urn:urn-smith:core:definition:scale-input
 */
export type ScaleInput = ScaleInputFields & v.Brand<"urn:urn-smith:core:definition:scale-input">;

/**
 * A decimal and the most digits it may have after the point
 *
 * @intent Types the input of the check of at-most-fraction-digits
 * @see urn:urn-smith:core:definition:scale-input
 */
export const ScaleInputSchema: v.GenericSchema<unknown, ScaleInput> = rt.define<ScaleInput>("urn:urn-smith:core:definition:scale-input", rt.object({ value: rt.decimal(), digits: DigitsSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "digits"] }));

/**
 * A decimal and the factor it must be a multiple of
 *
 * @intent Types the input of the check of multiple-of-factor
 * @see urn:urn-smith:core:definition:multiple-input
 */
export type MultipleInputFields = {
  value: rt.Decimal;
  factor: Factor;
};

/**
 * A decimal and the factor it must be a multiple of
 *
 * @intent Types the input of the check of multiple-of-factor
 * @see urn:urn-smith:core:definition:multiple-input
 */
export type MultipleInput = MultipleInputFields & v.Brand<"urn:urn-smith:core:definition:multiple-input">;

/**
 * A decimal and the factor it must be a multiple of
 *
 * @intent Types the input of the check of multiple-of-factor
 * @see urn:urn-smith:core:definition:multiple-input
 */
export const MultipleInputSchema: v.GenericSchema<unknown, MultipleInput> = rt.define<MultipleInput>("urn:urn-smith:core:definition:multiple-input", rt.object({ value: rt.decimal(), factor: FactorSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "factor"] }));

/**
 * A text and a count of code points
 *
 * @intent Types the input of the checks of at-least-characters and at-most-characters
 * @see urn:urn-smith:core:definition:length-input
 */
export type LengthInputFields = {
  value: string;
  count: Count;
};

/**
 * A text and a count of code points
 *
 * @intent Types the input of the checks of at-least-characters and at-most-characters
 * @see urn:urn-smith:core:definition:length-input
 */
export type LengthInput = LengthInputFields & v.Brand<"urn:urn-smith:core:definition:length-input">;

/**
 * A text and a count of code points
 *
 * @intent Types the input of the checks of at-least-characters and at-most-characters
 * @see urn:urn-smith:core:definition:length-input
 */
export const LengthInputSchema: v.GenericSchema<unknown, LengthInput> = rt.define<LengthInput>("urn:urn-smith:core:definition:length-input", rt.object({ value: rt.string(), count: CountSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "count"] }));

/**
 * A text and the regular expression that the whole text must match
 *
 * @intent Types the input of the check of matches-pattern
 * @see urn:urn-smith:core:definition:pattern-input
 */
export type PatternInputFields = {
  value: string;
  pattern: Regex;
};

/**
 * A text and the regular expression that the whole text must match
 *
 * @intent Types the input of the check of matches-pattern
 * @see urn:urn-smith:core:definition:pattern-input
 */
export type PatternInput = PatternInputFields & v.Brand<"urn:urn-smith:core:definition:pattern-input">;

/**
 * A text and the regular expression that the whole text must match
 *
 * @intent Types the input of the check of matches-pattern
 * @see urn:urn-smith:core:definition:pattern-input
 */
export const PatternInputSchema: v.GenericSchema<unknown, PatternInput> = rt.define<PatternInput>("urn:urn-smith:core:definition:pattern-input", rt.object({ value: rt.string(), pattern: RegexSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "pattern"] }));

/**
 * A text and the format it must have
 *
 * @intent Types the input of the check of standard-format
 * @see urn:urn-smith:core:definition:format-input
 */
export type FormatInputFields = {
  value: string;
  format: FormatName;
};

/**
 * A text and the format it must have
 *
 * @intent Types the input of the check of standard-format
 * @see urn:urn-smith:core:definition:format-input
 */
export type FormatInput = FormatInputFields & v.Brand<"urn:urn-smith:core:definition:format-input">;

/**
 * A text and the format it must have
 *
 * @intent Types the input of the check of standard-format
 * @see urn:urn-smith:core:definition:format-input
 */
export const FormatInputSchema: v.GenericSchema<unknown, FormatInput> = rt.define<FormatInput>("urn:urn-smith:core:definition:format-input", rt.object({ value: rt.string(), format: FormatNameSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "format"] }));

/**
 * A list and a count of items
 *
 * @intent Types the input of the checks of at-least-items and at-most-items
 * @see urn:urn-smith:core:definition:items-input
 */
export type ItemsInputFields<T> = {
  value: ListOf<T>;
  count: Count;
};

/**
 * A list and a count of items
 *
 * @intent Types the input of the checks of at-least-items and at-most-items
 * @see urn:urn-smith:core:definition:items-input
 */
export type ItemsInput<T> = ItemsInputFields<T> & v.Brand<"urn:urn-smith:core:definition:items-input">;

/**
 * A list and a count of items
 *
 * @intent Types the input of the checks of at-least-items and at-most-items
 * @see urn:urn-smith:core:definition:items-input
 */
export const itemsInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, ItemsInput<T>> =>
  rt.define<ItemsInput<T>>("urn:urn-smith:core:definition:items-input", rt.object({ value: listOfSchema(t), count: CountSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "count"] }));

/**
 * A list whose items must differ
 *
 * @intent Types the input of the check of distinct-items
 * @see urn:urn-smith:core:definition:unique-input
 */
export type UniqueInputFields<T> = {
  value: ListOf<T>;
};

/**
 * A list whose items must differ
 *
 * @intent Types the input of the check of distinct-items
 * @see urn:urn-smith:core:definition:unique-input
 */
export type UniqueInput<T> = UniqueInputFields<T> & v.Brand<"urn:urn-smith:core:definition:unique-input">;

/**
 * A list whose items must differ
 *
 * @intent Types the input of the check of distinct-items
 * @see urn:urn-smith:core:definition:unique-input
 */
export const uniqueInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, UniqueInput<T>> =>
  rt.define<UniqueInput<T>>("urn:urn-smith:core:definition:unique-input", rt.object({ value: listOfSchema(t) }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value"] }));

/**
 * A map and a count of entries
 *
 * @intent Types the input of the checks of at-least-entries and at-most-entries
 * @see urn:urn-smith:core:definition:entries-input
 */
export type EntriesInputFields<T> = {
  value: MapOf<T>;
  count: Count;
};

/**
 * A map and a count of entries
 *
 * @intent Types the input of the checks of at-least-entries and at-most-entries
 * @see urn:urn-smith:core:definition:entries-input
 */
export type EntriesInput<T> = EntriesInputFields<T> & v.Brand<"urn:urn-smith:core:definition:entries-input">;

/**
 * A map and a count of entries
 *
 * @intent Types the input of the checks of at-least-entries and at-most-entries
 * @see urn:urn-smith:core:definition:entries-input
 */
export const entriesInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, EntriesInput<T>> =>
  rt.define<EntriesInput<T>>("urn:urn-smith:core:definition:entries-input", rt.object({ value: mapOfSchema(t), count: CountSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "count"] }));

/**
 * An object and the names of the properties it must have
 *
 * @intent Types the input of the check of required-properties
 * @see urn:urn-smith:core:definition:required-input
 */
export type RequiredInputFields<T extends object> = {
  value: T;
  properties: PropertyNames;
};

/**
 * An object and the names of the properties it must have
 *
 * @intent Types the input of the check of required-properties
 * @see urn:urn-smith:core:definition:required-input
 */
export type RequiredInput<T extends object> = RequiredInputFields<T> & v.Brand<"urn:urn-smith:core:definition:required-input">;

/**
 * An object and the names of the properties it must have
 *
 * @intent Types the input of the check of required-properties
 * @see urn:urn-smith:core:definition:required-input
 */
export const requiredInputSchema = <T extends object>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, RequiredInput<T>> =>
  rt.define<RequiredInput<T>>("urn:urn-smith:core:definition:required-input", rt.object({ value: t, properties: PropertyNamesSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck, { properties: ["value", "properties"] }));

export interface CoreImplementation {
  /**
   * True when the two values have the same structure. Decimals compare by value, strings by code point, lists in order, and objects and maps by their entries
   *
   * @intent Gives each kind one equality
   * @see urn:urn-smith:core:operation:equals
   */
  equals<T>(input: PairFields<T>): boolean;
  /**
   * True when left comes before right. Decimals order by value, and strings by code point, one code point at a time
   *
   * @intent Is the one primitive of order
   * @see urn:urn-smith:core:operation:less-than
   */
  lessThan<T extends rt.Decimal | string>(input: PairFields<T>): boolean;
  /**
   * The exact sum of two decimals
   *
   * @intent Adds without rounding
   * @see urn:urn-smith:core:operation:add
   */
  add(input: PairFields<rt.Decimal>): rt.Decimal;
  /**
   * The decimal with its sign changed
   *
   * @intent Gives subtraction through add
   * @see urn:urn-smith:core:operation:negate
   */
  negate(input: OneValueFields<rt.Decimal>): rt.Decimal;
  /**
   * The exact product of two decimals
   *
   * @intent Multiplies without rounding
   * @see urn:urn-smith:core:operation:multiply
   */
  multiply(input: PairFields<rt.Decimal>): rt.Decimal;
  /**
   * The dividend divided by the divisor, rounded to scale digits by mode. A divisor of 0 fails
   *
   * @intent Is the only division, so every division says how it rounds
   * @see urn:urn-smith:core:operation:divide
   */
  divide(input: DivideInputFields): rt.Decimal;
  /**
   * The base multiplied by itself exponent times, exactly, and 1 when the exponent is 0
   *
   * @intent Gives whole powers, such as compound interest, without rounding
   * @see urn:urn-smith:core:operation:power
   */
  power(input: PowerInputFields): rt.Decimal;
  /**
   * The square root of the value, rounded to scale digits by mode. A negative value fails
   *
   * @intent Gives distances and deviations with stated rounding
   * @see urn:urn-smith:core:operation:square-root
   */
  squareRoot(input: RoundInputFields): rt.Decimal;
  /**
   * The number of digits after the point in the shortest exact form of the decimal
   *
   * @intent Lets a rule check whole numbers and cents
   * @see urn:urn-smith:core:operation:scale-of
   */
  scaleOf(input: OneValueFields<rt.Decimal>): rt.Decimal;
  /**
   * The left text followed by the right text
   *
   * @intent Joins two strings
   * @see urn:urn-smith:core:operation:concatenate
   */
  concatenate(input: PairFields<string>): string;
  /**
   * The code points of the text in order, each as a string of one code point
   *
   * @intent Turns a string into a list, so that every string operation can be a body over lists
   * @see urn:urn-smith:core:operation:code-points
   */
  codePoints(input: TextInputFields): ListOf<string>;
  /**
   * The code point of a text of one code point, as a decimal. Any other text fails
   *
   * @intent Lets a rule compute check digits and character classes
   * @see urn:urn-smith:core:operation:code-point
   */
  codePoint(input: TextInputFields): rt.Decimal;
  /**
   * True when the whole text matches the regular expression, one code point at a time
   *
   * @intent Checks the form of a text the same way in every target
   * @see urn:urn-smith:core:operation:matches
   */
  matches(input: MatchesInputFields): boolean;
  /**
   * True when the text has the format, by the grammar of its standard (RFC 3339, RFC 9562, RFC 5321 or RFC 3986)
   *
   * @intent Checks standard formats with one grammar in every target
   * @see urn:urn-smith:core:operation:has-format
   */
  hasFormat(input: HasFormatInputFields): boolean;
  /**
   * The text with each code point mapped by Unicode simple case folding, from the Unicode version URN Smith pins
   *
   * @intent Compares texts without letter case, the same in every target
   * @see urn:urn-smith:core:operation:case-fold
   */
  caseFold(input: TextInputFields): string;
  /**
   * The decimal that the text writes, with an optional minus, digits and an optional fraction. Any other text fails
   *
   * @intent Reads numbers held in text, such as the digits of a code
   * @see urn:urn-smith:core:operation:to-decimal
   */
  toDecimal(input: TextInputFields): rt.Decimal;
  /**
   * The shortest exact text of the decimal, with no exponent
   *
   * @intent Writes a number into a text, such as a reference
   * @see urn:urn-smith:core:operation:to-string
   */
  toString(input: OneValueFields<rt.Decimal>): string;
  /**
   * The SHA-256 of the UTF-8 bytes of the text, as 64 lowercase hexadecimal digits
   *
   * @intent Lets a rule check a checksum or a content address
   * @see urn:urn-smith:core:operation:sha256
   */
  sha256(input: TextInputFields): string;
  /**
   * The item at the index, from 0. An index that is not a whole number inside the list fails
   *
   * @intent Reads one item of a list
   * @see urn:urn-smith:core:operation:at
   */
  at<T>(input: AtInputFields<T>): T;
  /**
   * The list with the item added at its end
   *
   * @intent Builds lists in reduce
   * @see urn:urn-smith:core:operation:append
   */
  append<T>(input: AppendInputFields<T>): ListOf<T>;
  /**
   * Starts from start, then gives each item in order to step with the total so far. It runs over every item and never stops early
   *
   * @intent Is the one primitive that walks a list, so every quantifier ends and errors on any item count
   * @see urn:urn-smith:core:operation:reduce
   */
  reduce<T, A>(input: ReduceInputFields<T, A>): A;
  /**
   * The root and every value reached from it through the named child properties, in pre-order. A child property may be optional and may hold one value, a list, or a map of values when maps names it
   *
   * @intent Walks a recursive value of any depth, and always ends because each child is part of its parent
   * @see urn:urn-smith:core:operation:descendants
   */
  descendants<T>(input: DescendantsInputFields<T>): ListOf<T>;
  /**
   * Every pair of keys that a chain of one or more links joins, sorted by from and then by to
   *
   * @intent States rules on hierarchies and cycles, such as no role inherits from itself
   * @see urn:urn-smith:core:operation:reaches
   */
  reaches<T, K extends rt.Decimal | string>(input: ReachesInputFields<T, K>): ListOf<Link<K>>;
  /**
   * The entries of the map as a list, sorted by key by code point
   *
   * @intent Is the one primitive that reads a map
   * @see urn:urn-smith:core:operation:entries
   */
  entries<T>(input: MapInputFields<T>): ListOf<Entry<T>>;
  /**
   * Fails the evaluation with the reason, so the rule breaks. It has the type that its place needs
   *
   * @intent Lets a body refuse an input that has no answer, such as a position outside a text
   * @see urn:urn-smith:core:operation:fail
   */
  fail<T>(input: FailInputFields): T;
  /**
   * The timestamp that an RFC 3339 date-time text names. Any other text fails
   *
   * @intent Reads instants from data, whatever their offset
   * @see urn:urn-smith:core:operation:timestamp-of
   */
  timestampOf(input: TextInputFields): Timestamp;
  /**
   * The duration that a text such as 1h30m, -90s or 1.5h names, with the units h, m, s, ms, us and ns. Any other text fails
   *
   * @intent Writes lengths of time as people read them
   * @see urn:urn-smith:core:operation:duration-of
   */
  durationOf(input: TextInputFields): Duration;
  /**
   * The timestamp of the start of the day that a date text names, in the zone
   *
   * @intent Turns a date into the instant its day starts where it is lived
   * @see urn:urn-smith:core:operation:date
   */
  date(input: DateInputFields): Timestamp;
  /**
   * The calendar date and clock time of the timestamp in the zone, by the tz database URN Smith pins
   *
   * @intent Reads months, weekdays and hours where the time is lived
   * @see urn:urn-smith:core:operation:parts
   */
  parts(input: ZonedTimeFields): TimeParts;
  /**
   * The timestamp of a calendar date and clock time in the zone. A time that does not exist or that happens twice in the zone fails
   *
   * @intent Builds instants such as one month later or the next Monday
   * @see urn:urn-smith:core:operation:from-parts
   */
  fromParts(input: FromPartsInputFields): Timestamp;
  /**
   * The RFC 3339 text of the timestamp in the zone, with its offset and only the fraction digits it needs
   *
   * @intent Writes an instant into a text, such as a reference
   * @see urn:urn-smith:core:operation:format-time
   */
  formatTime(input: ZonedTimeFields): string;
  /**
   * True when the value is one of the choices
   *
   * @intent Checks the rule one-of-choices
   * @see urn:urn-smith:core:operation:one-of-choices-check
   */
  oneOfChoicesCheck<T extends boolean | rt.Decimal | string>(input: EnumInputFields<T>): boolean;
  /**
   * True when the value is the bound or more
   *
   * @intent Checks the rule at-least-bound
   * @see urn:urn-smith:core:operation:at-least-bound-check
   */
  atLeastBoundCheck(input: BoundInputFields): boolean;
  /**
   * True when the value is more than the bound
   *
   * @intent Checks the rule more-than-bound
   * @see urn:urn-smith:core:operation:more-than-bound-check
   */
  moreThanBoundCheck(input: BoundInputFields): boolean;
  /**
   * True when the value is the bound or less
   *
   * @intent Checks the rule at-most-bound
   * @see urn:urn-smith:core:operation:at-most-bound-check
   */
  atMostBoundCheck(input: BoundInputFields): boolean;
  /**
   * True when the value is less than the bound
   *
   * @intent Checks the rule less-than-bound
   * @see urn:urn-smith:core:operation:less-than-bound-check
   */
  lessThanBoundCheck(input: BoundInputFields): boolean;
  /**
   * True when the value has at most the digits after the point
   *
   * @intent Checks the rule at-most-fraction-digits
   * @see urn:urn-smith:core:operation:at-most-fraction-digits-check
   */
  atMostFractionDigitsCheck(input: ScaleInputFields): boolean;
  /**
   * True when the value is a whole number of times the factor
   *
   * @intent Checks the rule multiple-of-factor
   * @see urn:urn-smith:core:operation:multiple-of-factor-check
   */
  multipleOfFactorCheck(input: MultipleInputFields): boolean;
  /**
   * True when the text has the count of code points or more
   *
   * @intent Checks the rule at-least-characters
   * @see urn:urn-smith:core:operation:at-least-characters-check
   */
  atLeastCharactersCheck(input: LengthInputFields): boolean;
  /**
   * True when the text has the count of code points or fewer
   *
   * @intent Checks the rule at-most-characters
   * @see urn:urn-smith:core:operation:at-most-characters-check
   */
  atMostCharactersCheck(input: LengthInputFields): boolean;
  /**
   * True when the whole text matches the regular expression, which the rule use writes as a literal
   *
   * @intent Checks the rule matches-pattern
   * @see urn:urn-smith:core:operation:matches-pattern-check
   */
  matchesPatternCheck(input: PatternInputFields): boolean;
  /**
   * True when the text has the standard format
   *
   * @intent Checks the rule standard-format
   * @see urn:urn-smith:core:operation:standard-format-check
   */
  standardFormatCheck(input: FormatInputFields): boolean;
  /**
   * True when the list has the count of items or more
   *
   * @intent Checks the rule at-least-items
   * @see urn:urn-smith:core:operation:at-least-items-check
   */
  atLeastItemsCheck<T>(input: ItemsInputFields<T>): boolean;
  /**
   * True when the list has the count of items or fewer
   *
   * @intent Checks the rule at-most-items
   * @see urn:urn-smith:core:operation:at-most-items-check
   */
  atMostItemsCheck<T>(input: ItemsInputFields<T>): boolean;
  /**
   * True when no item of the list occurs two times
   *
   * @intent Checks the rule distinct-items
   * @see urn:urn-smith:core:operation:distinct-items-check
   */
  distinctItemsCheck<T>(input: UniqueInputFields<T>): boolean;
  /**
   * True when the map has the count of entries or more
   *
   * @intent Checks the rule at-least-entries
   * @see urn:urn-smith:core:operation:at-least-entries-check
   */
  atLeastEntriesCheck<T>(input: EntriesInputFields<T>): boolean;
  /**
   * True when the map has the count of entries or fewer
   *
   * @intent Checks the rule at-most-entries
   * @see urn:urn-smith:core:operation:at-most-entries-check
   */
  atMostEntriesCheck<T>(input: EntriesInputFields<T>): boolean;
  /**
   * True when the object has each of the properties. It is built in, because a body cannot name a property that the input gives
   *
   * @intent Checks the rule required-properties
   * @see urn:urn-smith:core:operation:required-properties-check
   */
  requiredPropertiesCheck<T extends object>(input: RequiredInputFields<T>): boolean;
}

/**
 * True when the two values have the same structure. Decimals compare by value, strings by code point, lists in order, and objects and maps by their entries
 *
 * @intent Gives each kind one equality
 * @see urn:urn-smith:core:operation:equals
 */
export function equals<T>(input: PairFields<T>): boolean {
  return implementation.equals(input);
}

/**
 * True when left comes before right. Decimals order by value, and strings by code point, one code point at a time
 *
 * @intent Is the one primitive of order
 * @see urn:urn-smith:core:operation:less-than
 */
export function lessThan<T extends rt.Decimal | string>(input: PairFields<T>): boolean {
  return implementation.lessThan(input);
}

/**
 * The exact sum of two decimals
 *
 * @intent Adds without rounding
 * @see urn:urn-smith:core:operation:add
 */
export function add(input: PairFields<rt.Decimal>): rt.Decimal {
  return implementation.add(input);
}

/**
 * The decimal with its sign changed
 *
 * @intent Gives subtraction through add
 * @see urn:urn-smith:core:operation:negate
 */
export function negate(input: OneValueFields<rt.Decimal>): rt.Decimal {
  return implementation.negate(input);
}

/**
 * The exact product of two decimals
 *
 * @intent Multiplies without rounding
 * @see urn:urn-smith:core:operation:multiply
 */
export function multiply(input: PairFields<rt.Decimal>): rt.Decimal {
  return implementation.multiply(input);
}

/**
 * The dividend divided by the divisor, rounded to scale digits by mode. A divisor of 0 fails
 *
 * @intent Is the only division, so every division says how it rounds
 * @see urn:urn-smith:core:operation:divide
 */
export function divide(input: DivideInputFields): rt.Decimal {
  return implementation.divide(input);
}

/**
 * The base multiplied by itself exponent times, exactly, and 1 when the exponent is 0
 *
 * @intent Gives whole powers, such as compound interest, without rounding
 * @see urn:urn-smith:core:operation:power
 */
export function power(input: PowerInputFields): rt.Decimal {
  return implementation.power(input);
}

/**
 * The square root of the value, rounded to scale digits by mode. A negative value fails
 *
 * @intent Gives distances and deviations with stated rounding
 * @see urn:urn-smith:core:operation:square-root
 */
export function squareRoot(input: RoundInputFields): rt.Decimal {
  return implementation.squareRoot(input);
}

/**
 * The number of digits after the point in the shortest exact form of the decimal
 *
 * @intent Lets a rule check whole numbers and cents
 * @see urn:urn-smith:core:operation:scale-of
 */
export function scaleOf(input: OneValueFields<rt.Decimal>): rt.Decimal {
  return implementation.scaleOf(input);
}

/**
 * The left text followed by the right text
 *
 * @intent Joins two strings
 * @see urn:urn-smith:core:operation:concatenate
 */
export function concatenate(input: PairFields<string>): string {
  return implementation.concatenate(input);
}

/**
 * The code points of the text in order, each as a string of one code point
 *
 * @intent Turns a string into a list, so that every string operation can be a body over lists
 * @see urn:urn-smith:core:operation:code-points
 */
export function codePoints(input: TextInputFields): ListOf<string> {
  return implementation.codePoints(input);
}

/**
 * The code point of a text of one code point, as a decimal. Any other text fails
 *
 * @intent Lets a rule compute check digits and character classes
 * @see urn:urn-smith:core:operation:code-point
 */
export function codePoint(input: TextInputFields): rt.Decimal {
  return implementation.codePoint(input);
}

/**
 * True when the whole text matches the regular expression, one code point at a time
 *
 * @intent Checks the form of a text the same way in every target
 * @see urn:urn-smith:core:operation:matches
 */
export function matches(input: MatchesInputFields): boolean {
  return implementation.matches(input);
}

/**
 * True when the text has the format, by the grammar of its standard (RFC 3339, RFC 9562, RFC 5321 or RFC 3986)
 *
 * @intent Checks standard formats with one grammar in every target
 * @see urn:urn-smith:core:operation:has-format
 */
export function hasFormat(input: HasFormatInputFields): boolean {
  return implementation.hasFormat(input);
}

/**
 * The text with each code point mapped by Unicode simple case folding, from the Unicode version URN Smith pins
 *
 * @intent Compares texts without letter case, the same in every target
 * @see urn:urn-smith:core:operation:case-fold
 */
export function caseFold(input: TextInputFields): string {
  return implementation.caseFold(input);
}

/**
 * The decimal that the text writes, with an optional minus, digits and an optional fraction. Any other text fails
 *
 * @intent Reads numbers held in text, such as the digits of a code
 * @see urn:urn-smith:core:operation:to-decimal
 */
export function toDecimal(input: TextInputFields): rt.Decimal {
  return implementation.toDecimal(input);
}

/**
 * The shortest exact text of the decimal, with no exponent
 *
 * @intent Writes a number into a text, such as a reference
 * @see urn:urn-smith:core:operation:to-string
 */
export function toString(input: OneValueFields<rt.Decimal>): string {
  return implementation.toString(input);
}

/**
 * The SHA-256 of the UTF-8 bytes of the text, as 64 lowercase hexadecimal digits
 *
 * @intent Lets a rule check a checksum or a content address
 * @see urn:urn-smith:core:operation:sha256
 */
export function sha256(input: TextInputFields): string {
  return implementation.sha256(input);
}

/**
 * The item at the index, from 0. An index that is not a whole number inside the list fails
 *
 * @intent Reads one item of a list
 * @see urn:urn-smith:core:operation:at
 */
export function at<T>(input: AtInputFields<T>): T {
  return implementation.at(input);
}

/**
 * The list with the item added at its end
 *
 * @intent Builds lists in reduce
 * @see urn:urn-smith:core:operation:append
 */
export function append<T>(input: AppendInputFields<T>): ListOf<T> {
  return implementation.append(input);
}

/**
 * Starts from start, then gives each item in order to step with the total so far. It runs over every item and never stops early
 *
 * @intent Is the one primitive that walks a list, so every quantifier ends and errors on any item count
 * @see urn:urn-smith:core:operation:reduce
 */
export function reduce<T, A>(input: ReduceInputFields<T, A>): A {
  return implementation.reduce(input);
}

/**
 * The root and every value reached from it through the named child properties, in pre-order. A child property may be optional and may hold one value, a list, or a map of values when maps names it
 *
 * @intent Walks a recursive value of any depth, and always ends because each child is part of its parent
 * @see urn:urn-smith:core:operation:descendants
 */
export function descendants<T>(input: DescendantsInputFields<T>): ListOf<T> {
  return implementation.descendants(input);
}

/**
 * Every pair of keys that a chain of one or more links joins, sorted by from and then by to
 *
 * @intent States rules on hierarchies and cycles, such as no role inherits from itself
 * @see urn:urn-smith:core:operation:reaches
 */
export function reaches<T, K extends rt.Decimal | string>(input: ReachesInputFields<T, K>): ListOf<Link<K>> {
  return implementation.reaches(input);
}

/**
 * The entries of the map as a list, sorted by key by code point
 *
 * @intent Is the one primitive that reads a map
 * @see urn:urn-smith:core:operation:entries
 */
export function entries<T>(input: MapInputFields<T>): ListOf<Entry<T>> {
  return implementation.entries(input);
}

/**
 * Fails the evaluation with the reason, so the rule breaks. It has the type that its place needs
 *
 * @intent Lets a body refuse an input that has no answer, such as a position outside a text
 * @see urn:urn-smith:core:operation:fail
 */
export function fail<T>(input: FailInputFields): T {
  return implementation.fail(input);
}

/**
 * The timestamp that an RFC 3339 date-time text names. Any other text fails
 *
 * @intent Reads instants from data, whatever their offset
 * @see urn:urn-smith:core:operation:timestamp-of
 */
export function timestampOf(input: TextInputFields): Timestamp {
  return implementation.timestampOf(input);
}

/**
 * The duration that a text such as 1h30m, -90s or 1.5h names, with the units h, m, s, ms, us and ns. Any other text fails
 *
 * @intent Writes lengths of time as people read them
 * @see urn:urn-smith:core:operation:duration-of
 */
export function durationOf(input: TextInputFields): Duration {
  return implementation.durationOf(input);
}

/**
 * The timestamp of the start of the day that a date text names, in the zone
 *
 * @intent Turns a date into the instant its day starts where it is lived
 * @see urn:urn-smith:core:operation:date
 */
export function date(input: DateInputFields): Timestamp {
  return implementation.date(input);
}

/**
 * The calendar date and clock time of the timestamp in the zone, by the tz database URN Smith pins
 *
 * @intent Reads months, weekdays and hours where the time is lived
 * @see urn:urn-smith:core:operation:parts
 */
export function parts(input: ZonedTimeFields): TimeParts {
  return implementation.parts(input);
}

/**
 * The timestamp of a calendar date and clock time in the zone. A time that does not exist or that happens twice in the zone fails
 *
 * @intent Builds instants such as one month later or the next Monday
 * @see urn:urn-smith:core:operation:from-parts
 */
export function fromParts(input: FromPartsInputFields): Timestamp {
  return implementation.fromParts(input);
}

/**
 * The RFC 3339 text of the timestamp in the zone, with its offset and only the fraction digits it needs
 *
 * @intent Writes an instant into a text, such as a reference
 * @see urn:urn-smith:core:operation:format-time
 */
export function formatTime(input: ZonedTimeFields): string {
  return implementation.formatTime(input);
}

/**
 * True when the value is false
 *
 * @intent Gives negation through if
 * @see urn:urn-smith:core:operation:not
 */
export function not(input: OneValueFields<boolean>): boolean {
  return (input.value ? false : true);
}

/**
 * True when both values are true. When left is false, right is not evaluated
 *
 * @intent Lets a guard on the left protect the right
 * @see urn:urn-smith:core:operation:and
 */
export function and(input: PairFields<boolean>): boolean {
  return (input.left ? input.right : false);
}

/**
 * True when either value is true. When left is true, right is not evaluated
 *
 * @intent Lets a guard on the left protect the right
 * @see urn:urn-smith:core:operation:or
 */
export function or(input: PairFields<boolean>): boolean {
  return (input.left ? true : input.right);
}

/**
 * True when the two values differ
 *
 * @intent Writes inequality through equals
 * @see urn:urn-smith:core:operation:not-equals
 */
export function notEquals<T>(input: PairFields<T>): boolean {
  return not({ value: equals<T>({ left: input.left, right: input.right }) });
}

/**
 * True when left comes after right
 *
 * @intent Writes the mirror of less-than through it
 * @see urn:urn-smith:core:operation:greater-than
 */
export function greaterThan<T extends rt.Decimal | string>(input: PairFields<T>): boolean {
  return lessThan<T>({ left: input.right, right: input.left });
}

/**
 * True when left is right or comes before it
 *
 * @intent Writes a bound that includes its edge through less-than
 * @see urn:urn-smith:core:operation:at-most
 */
export function atMost<T extends rt.Decimal | string>(input: PairFields<T>): boolean {
  return not({ value: lessThan<T>({ left: input.right, right: input.left }) });
}

/**
 * True when left is right or comes after it
 *
 * @intent Writes a bound that includes its edge through less-than
 * @see urn:urn-smith:core:operation:at-least
 */
export function atLeast<T extends rt.Decimal | string>(input: PairFields<T>): boolean {
  return not({ value: lessThan<T>({ left: input.left, right: input.right }) });
}

/**
 * The exact difference of two decimals
 *
 * @intent Writes subtraction through add and negate
 * @see urn:urn-smith:core:operation:subtract
 */
export function subtract(input: PairFields<rt.Decimal>): rt.Decimal {
  return add({ left: input.left, right: negate({ value: input.right }) });
}

/**
 * The value rounded to scale digits by mode
 *
 * @intent Writes rounding through divide
 * @see urn:urn-smith:core:operation:round
 */
export function round(input: RoundInputFields): rt.Decimal {
  return divide({ dividend: input.value, divisor: rt.Decimal.of("1"), scale: input.scale, mode: input.mode });
}

/**
 * What is left of left after the whole number of times right fits in it, with the sign of left. A right of 0 fails
 *
 * @intent Writes the remainder through divide, as JavaScript, Go and Rust compute it
 * @see urn:urn-smith:core:operation:remainder
 */
export function remainder(input: PairFields<rt.Decimal>): rt.Decimal {
  return subtract({ left: input.left, right: multiply({ left: input.right, right: divide({ dividend: input.left, divisor: input.right, scale: rt.parseOrFail(ResultScaleSchema, rt.Decimal.of("0"), "urn:urn-smith:core:operation:remainder"), mode: rt.parseOrFail(RoundingModeSchema, "down", "urn:urn-smith:core:operation:remainder") }) }) });
}

/**
 * The decimal without its sign
 *
 * @intent Writes the size of a difference
 * @see urn:urn-smith:core:operation:absolute
 */
export function absolute(input: OneValueFields<rt.Decimal>): rt.Decimal {
  return (lessThan<rt.Decimal>({ left: input.value, right: rt.Decimal.of("0") }) ? negate({ value: input.value }) : input.value);
}

/**
 * The number of items in the list
 *
 * @intent Counts a list through reduce
 * @see urn:urn-smith:core:operation:size
 */
export function size<T>(input: ListInputFields<T>): rt.Decimal {
  return reduce<T, rt.Decimal>({ list: input.list, start: rt.Decimal.of("0"), step: ({ total: counted }) => add({ left: counted, right: rt.Decimal.of("1") }) });
}

/**
 * True when holds is true for every item, and true for an empty list. It tests every item, so an error on any item fails
 *
 * @intent States a rule about every item of a list
 * @see urn:urn-smith:core:operation:all
 */
export function all<T>(input: TestInputFields<T>): boolean {
  return reduce<T, boolean>({ list: input.list, start: true, step: ({ total: soFar, item: candidate }) => { const holds = input.holds({ item: candidate }); return (soFar && holds); } });
}

/**
 * True when holds is true for at least one item, and false for an empty list
 *
 * @intent Writes the mirror of all through it
 * @see urn:urn-smith:core:operation:exists
 */
export function exists<T>(input: TestInputFields<T>): boolean {
  return not({ value: all<T>({ list: input.list, holds: ({ item: candidate }) => not({ value: input.holds({ item: candidate }) }) }) });
}

/**
 * The number of items for which holds is true
 *
 * @intent Counts the items that pass a test
 * @see urn:urn-smith:core:operation:count
 */
export function count<T>(input: TestInputFields<T>): rt.Decimal {
  return reduce<T, rt.Decimal>({ list: input.list, start: rt.Decimal.of("0"), step: ({ total: counted, item: candidate }) => (input.holds({ item: candidate }) ? add({ left: counted, right: rt.Decimal.of("1") }) : counted) });
}

/**
 * The exact total of the number that each item adds, and 0 for an empty list
 *
 * @intent Totals a list, such as the amounts of its lines
 * @see urn:urn-smith:core:operation:sum
 */
export function sum<T>(input: SumInputFields<T>): rt.Decimal {
  return reduce<T, rt.Decimal>({ list: input.list, start: rt.Decimal.of("0"), step: ({ total: running, item: candidate }) => add({ left: running, right: input.of({ item: candidate }) }) });
}

/**
 * The items for which holds is true, in order
 *
 * @intent Keeps the items that pass a test
 * @see urn:urn-smith:core:operation:filter
 */
export function filter<T>(input: TestInputFields<T>): ListOf<T> {
  return (reduce<T, T[]>({ list: input.list, start: ([] as unknown as ListOf<T>), step: ({ total: kept, item: candidate }) => (input.holds({ item: candidate }) ? append<T>({ list: (kept as never), item: candidate }) : kept) }) as never);
}

/**
 * The value that each item becomes, in order
 *
 * @intent Turns a list into the list of one property or computed value of each item
 * @see urn:urn-smith:core:operation:transform
 */
export function transform<T, U>(input: TransformInputFields<T, U>): ListOf<U> {
  return (reduce<T, U[]>({ list: input.list, start: ([] as unknown as ListOf<U>), step: ({ total: done, item: candidate }) => append<U>({ list: (done as never), item: input.gives({ item: candidate }) }) }) as never);
}

/**
 * True when the list has an item equal to the value
 *
 * @intent Checks membership, such as a value among the choices of enum
 * @see urn:urn-smith:core:operation:contains-item
 */
export function containsItem<T>(input: ItemInputFields<T>): boolean {
  return exists<T>({ list: input.list, holds: ({ item: candidate }) => equals<T>({ left: candidate, right: input.item }) });
}

/**
 * The number of code points of the text
 *
 * @intent Measures a text the same way in every target
 * @see urn:urn-smith:core:operation:length
 */
export function length(input: TextInputFields): rt.Decimal {
  return size<string>({ list: codePoints({ text: input.text }) });
}

/**
 * The code points of the text from position from up to position to, not included. A range outside the text fails
 *
 * @intent Reads a part of a text by position
 * @see urn:urn-smith:core:operation:slice
 */
export function slice(input: SliceInputFields): string {
  return ((atMost<rt.Decimal>({ left: rt.Decimal.of("0"), right: input.from }) && (atMost<rt.Decimal>({ left: input.from, right: input.to }) && atMost<rt.Decimal>({ left: input.to, right: length({ text: input.text }) }))) ? (() => { const done = reduce<string, SliceStateFields>({ list: codePoints({ text: input.text }), start: rt.parseOrFail(SliceStateSchema, { position: rt.Decimal.of("0"), built: "" }, "urn:urn-smith:core:operation:slice"), step: ({ total: state, item: character }) => rt.parseOrFail(SliceStateSchema, { position: add({ left: state.position, right: rt.Decimal.of("1") }), built: ((atMost<rt.Decimal>({ left: input.from, right: state.position }) && lessThan<rt.Decimal>({ left: state.position, right: input.to })) ? concatenate({ left: state.built, right: character }) : state.built) }, "urn:urn-smith:core:operation:slice") }); return done.built; })() : fail<string>({ because: "the range is outside the text" }));
}

/**
 * The positions of the list, 0 to one less than its size, in order
 *
 * @intent Lets a rule refer to the position of each item
 * @see urn:urn-smith:core:operation:indices
 */
export function indices<T>(input: ListInputFields<T>): ListOf<rt.Decimal> {
  return rt.parseOrFail(listOfSchema(rt.decimal()), reduce<T, rt.Decimal[]>({ list: input.list, start: rt.parseOrFail(listOfSchema(rt.decimal()), [], "urn:urn-smith:core:operation:indices"), step: ({ total: positions }) => append<rt.Decimal>({ list: (positions as never), item: size<rt.Decimal>({ list: (positions as never) }) }) }), "urn:urn-smith:core:operation:indices");
}

/**
 * True when the text begins with the part
 *
 * @intent Checks a prefix
 * @see urn:urn-smith:core:operation:starts-with
 */
export function startsWith(input: PartInputFields): boolean {
  return (atMost<rt.Decimal>({ left: length({ text: input.part }), right: length({ text: input.text }) }) && equals<string>({ left: slice({ text: input.text, from: rt.Decimal.of("0"), to: length({ text: input.part }) }), right: input.part }));
}

/**
 * True when the text ends with the part
 *
 * @intent Checks a suffix
 * @see urn:urn-smith:core:operation:ends-with
 */
export function endsWith(input: PartInputFields): boolean {
  return (atMost<rt.Decimal>({ left: length({ text: input.part }), right: length({ text: input.text }) }) && equals<string>({ left: slice({ text: input.text, from: subtract({ left: length({ text: input.text }), right: length({ text: input.part }) }), to: length({ text: input.text }) }), right: input.part }));
}

/**
 * True when the part occurs in the text, and true for an empty part
 *
 * @intent Checks that a text holds another
 * @see urn:urn-smith:core:operation:contains-text
 */
export function containsText(input: PartInputFields): boolean {
  return (equals<string>({ left: input.part, right: "" }) || exists<rt.Decimal>({ list: indices<string>({ list: codePoints({ text: input.text }) }), holds: ({ item: start }) => (atMost<rt.Decimal>({ left: add({ left: start, right: length({ text: input.part }) }), right: length({ text: input.text }) }) && equals<string>({ left: slice({ text: input.text, from: start, to: add({ left: start, right: length({ text: input.part }) }) }), right: input.part })) }));
}

/**
 * True when the map has the key
 *
 * @intent Checks a key through entries
 * @see urn:urn-smith:core:operation:has-key
 */
export function hasKey<T>(input: KeyInputFields<T>): boolean {
  return exists<Entry<T>>({ list: entries<T>({ map: input.map }), holds: ({ item: pair }) => equals<string>({ left: pair.key, right: input.key }) });
}

/**
 * The value of the key in the map. A missing key fails
 *
 * @intent Reads one value of a map
 * @see urn:urn-smith:core:operation:get
 */
export function get<T>(input: KeyInputFields<T>): T {
  const found = at<Entry<T>>({ list: filter<Entry<T>>({ list: entries<T>({ map: input.map }), holds: ({ item: pair }) => equals<string>({ left: pair.key, right: input.key }) }), index: rt.Decimal.of("0") });
  return found.value;
}

/**
 * The timestamp the duration after the given one
 *
 * @intent Adds a length of time to an instant exactly
 * @see urn:urn-smith:core:operation:later
 */
export function later(input: ShiftInputFields): Timestamp {
  return rt.parseOrFail(TimestampSchema, { seconds: rt.parseOrFail(TimestampSecondsSchema, add({ left: input.at.seconds, right: input.by.seconds }), "urn:urn-smith:core:operation:later") }, "urn:urn-smith:core:operation:later");
}

/**
 * The duration from start to end, negative when end is first
 *
 * @intent Measures the time between two instants exactly
 * @see urn:urn-smith:core:operation:between
 */
export function between(input: TimestampsFields): Duration {
  return rt.parseOrFail(DurationSchema, { seconds: rt.parseOrFail(DurationSecondsSchema, subtract({ left: input.end.seconds, right: input.start.seconds }), "urn:urn-smith:core:operation:between") }, "urn:urn-smith:core:operation:between");
}

/**
 * True when the value is one of the choices
 *
 * @intent Checks the rule one-of-choices
 * @see urn:urn-smith:core:operation:one-of-choices-check
 */
export function oneOfChoicesCheck<T extends boolean | rt.Decimal | string>(input: EnumInputFields<T>): boolean {
  return implementation.oneOfChoicesCheck(input);
}

/**
 * True when the value is the bound or more
 *
 * @intent Checks the rule at-least-bound
 * @see urn:urn-smith:core:operation:at-least-bound-check
 */
export function atLeastBoundCheck(input: BoundInputFields): boolean {
  return implementation.atLeastBoundCheck(input);
}

/**
 * True when the value is more than the bound
 *
 * @intent Checks the rule more-than-bound
 * @see urn:urn-smith:core:operation:more-than-bound-check
 */
export function moreThanBoundCheck(input: BoundInputFields): boolean {
  return implementation.moreThanBoundCheck(input);
}

/**
 * True when the value is the bound or less
 *
 * @intent Checks the rule at-most-bound
 * @see urn:urn-smith:core:operation:at-most-bound-check
 */
export function atMostBoundCheck(input: BoundInputFields): boolean {
  return implementation.atMostBoundCheck(input);
}

/**
 * True when the value is less than the bound
 *
 * @intent Checks the rule less-than-bound
 * @see urn:urn-smith:core:operation:less-than-bound-check
 */
export function lessThanBoundCheck(input: BoundInputFields): boolean {
  return implementation.lessThanBoundCheck(input);
}

/**
 * True when the value has at most the digits after the point
 *
 * @intent Checks the rule at-most-fraction-digits
 * @see urn:urn-smith:core:operation:at-most-fraction-digits-check
 */
export function atMostFractionDigitsCheck(input: ScaleInputFields): boolean {
  return implementation.atMostFractionDigitsCheck(input);
}

/**
 * True when the value is a whole number of times the factor
 *
 * @intent Checks the rule multiple-of-factor
 * @see urn:urn-smith:core:operation:multiple-of-factor-check
 */
export function multipleOfFactorCheck(input: MultipleInputFields): boolean {
  return implementation.multipleOfFactorCheck(input);
}

/**
 * True when the text has the count of code points or more
 *
 * @intent Checks the rule at-least-characters
 * @see urn:urn-smith:core:operation:at-least-characters-check
 */
export function atLeastCharactersCheck(input: LengthInputFields): boolean {
  return implementation.atLeastCharactersCheck(input);
}

/**
 * True when the text has the count of code points or fewer
 *
 * @intent Checks the rule at-most-characters
 * @see urn:urn-smith:core:operation:at-most-characters-check
 */
export function atMostCharactersCheck(input: LengthInputFields): boolean {
  return implementation.atMostCharactersCheck(input);
}

/**
 * True when the whole text matches the regular expression, which the rule use writes as a literal
 *
 * @intent Checks the rule matches-pattern
 * @see urn:urn-smith:core:operation:matches-pattern-check
 */
export function matchesPatternCheck(input: PatternInputFields): boolean {
  return implementation.matchesPatternCheck(input);
}

/**
 * True when the text has the standard format
 *
 * @intent Checks the rule standard-format
 * @see urn:urn-smith:core:operation:standard-format-check
 */
export function standardFormatCheck(input: FormatInputFields): boolean {
  return implementation.standardFormatCheck(input);
}

/**
 * True when the list has the count of items or more
 *
 * @intent Checks the rule at-least-items
 * @see urn:urn-smith:core:operation:at-least-items-check
 */
export function atLeastItemsCheck<T>(input: ItemsInputFields<T>): boolean {
  return implementation.atLeastItemsCheck(input);
}

/**
 * True when the list has the count of items or fewer
 *
 * @intent Checks the rule at-most-items
 * @see urn:urn-smith:core:operation:at-most-items-check
 */
export function atMostItemsCheck<T>(input: ItemsInputFields<T>): boolean {
  return implementation.atMostItemsCheck(input);
}

/**
 * True when no item of the list occurs two times
 *
 * @intent Checks the rule distinct-items
 * @see urn:urn-smith:core:operation:distinct-items-check
 */
export function distinctItemsCheck<T>(input: UniqueInputFields<T>): boolean {
  return implementation.distinctItemsCheck(input);
}

/**
 * True when the map has the count of entries or more
 *
 * @intent Checks the rule at-least-entries
 * @see urn:urn-smith:core:operation:at-least-entries-check
 */
export function atLeastEntriesCheck<T>(input: EntriesInputFields<T>): boolean {
  return implementation.atLeastEntriesCheck(input);
}

/**
 * True when the map has the count of entries or fewer
 *
 * @intent Checks the rule at-most-entries
 * @see urn:urn-smith:core:operation:at-most-entries-check
 */
export function atMostEntriesCheck<T>(input: EntriesInputFields<T>): boolean {
  return implementation.atMostEntriesCheck(input);
}

/**
 * True when the object has each of the properties. It is built in, because a body cannot name a property that the input gives
 *
 * @intent Checks the rule required-properties
 * @see urn:urn-smith:core:operation:required-properties-check
 */
export function requiredPropertiesCheck<T extends object>(input: RequiredInputFields<T>): boolean {
  return implementation.requiredPropertiesCheck(input);
}
