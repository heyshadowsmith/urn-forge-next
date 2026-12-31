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
  message: ["Must have ", { parameter: "count" }, " or more characters"],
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
  message: ["Must have ", { parameter: "count" }, " or fewer characters"],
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
  message: ["Must have ", { parameter: "count" }, " or more items"],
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
  message: ["Must have ", { parameter: "count" }, " or fewer items"],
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
  message: ["Must have ", { parameter: "count" }, " or more entries"],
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
  message: ["Must have ", { parameter: "count" }, " or fewer entries"],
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
};

/**
 * A list whose items are values of t
 *
 * @intent Types every list that a core operation takes or gives
 * @see urn:urn-smith:core:definition:list-of
 */
export interface ListOf<T> extends Array<T>, v.Brand<"urn:urn-smith:core:definition:list-of"> {}

/** A list whose items are values of t, before URN Smith checks it */
export interface UncheckedListOf<T> extends Array<T>, Partial<v.Brand<"urn:urn-smith:core:definition:list-of">> {}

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
export interface MapOf<T> extends v.Brand<"urn:urn-smith:core:definition:map-of"> { [key: string]: T }

/** A map from strings to values of t, before URN Smith checks it */
export interface UncheckedMapOf<T> { [key: string]: T }

/**
 * A map from strings to values of t
 *
 * @intent Types every map that a core operation takes
 * @see urn:urn-smith:core:definition:map-of
 */
export const mapOfSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, MapOf<T>> =>
  rt.define<MapOf<T>>("urn:urn-smith:core:definition:map-of", rt.map(rt.string(), t));

/**
 * An I-Regexp (RFC 9485) that a whole string must match. It is always a literal of the contract
 *
 * @intent Matches the same strings in every target, and never fails at run time for a bad pattern
 * @see urn:urn-smith:core:definition:regex
 */
export type Regex = string & v.Brand<"urn:urn-smith:core:definition:regex">;

/** An I-Regexp (RFC 9485) that a whole string must match. It is always a literal of the contract, before URN Smith checks it */
export type UncheckedRegex = string & Partial<v.Brand<"urn:urn-smith:core:definition:regex">>;

/**
 * An I-Regexp (RFC 9485) that a whole string must match. It is always a literal of the contract
 *
 * @intent Matches the same strings in every target, and never fails at run time for a bad pattern
 * @see urn:urn-smith:core:definition:regex
 */
export const RegexSchema: v.GenericSchema<unknown, Regex> = rt.define<Regex>("urn:urn-smith:core:definition:regex", rt.string());

/**
 * The name of a standard text format. A date and a date-time are in the years 0001 to 9999
 *
 * @intent Names a format by its standard, not by a hand-written pattern
 * @see urn:urn-smith:core:definition:format-name
 */
export type FormatName = string & v.Brand<"urn:urn-smith:core:definition:format-name">;

/** The name of a standard text format. A date and a date-time are in the years 0001 to 9999, before URN Smith checks it */
export type UncheckedFormatName = string & Partial<v.Brand<"urn:urn-smith:core:definition:format-name">>;

/**
 * The name of a standard text format. A date and a date-time are in the years 0001 to 9999
 *
 * @intent Names a format by its standard, not by a hand-written pattern
 * @see urn:urn-smith:core:definition:format-name
 */
export const FormatNameSchema: v.GenericSchema<unknown, FormatName> = rt.define<FormatName>("urn:urn-smith:core:definition:format-name", rt.string(), rt.ruleCheck(oneOfChoicesRule, oneOfChoicesCheck$, { choices: ["date", "date-time", "time", "uuid", "email", "uri"] }));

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

/** One text, before URN Smith checks it */
export type UncheckedTextInput = {
  text: string;
};

/**
 * One text
 *
 * @intent Types the input of each operation that takes one string
 * @see urn:urn-smith:core:definition:text-input
 */
export const TextInputSchema: v.GenericSchema<unknown, TextInput> = rt.define<TextInput>("urn:urn-smith:core:definition:text-input", rt.object({ text: rt.string() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["text"] }));

/**
 * The seconds of a timestamp, to the nanosecond
 *
 * @intent Keeps a timestamp between 0001-01-01T00:00:00Z and 9999-12-31T23:59:59.999999999Z
 * @see urn:urn-smith:core:definition:timestamp-seconds
 */
export type TimestampSeconds = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:timestamp-seconds">;

/** The seconds of a timestamp, to the nanosecond, before URN Smith checks it */
export type UncheckedTimestampSeconds = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:timestamp-seconds">>;

/**
 * The seconds of a timestamp, to the nanosecond
 *
 * @intent Keeps a timestamp between 0001-01-01T00:00:00Z and 9999-12-31T23:59:59.999999999Z
 * @see urn:urn-smith:core:definition:timestamp-seconds
 */
export const TimestampSecondsSchema: v.GenericSchema<unknown, TimestampSeconds> = rt.define<TimestampSeconds>("urn:urn-smith:core:definition:timestamp-seconds", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("9") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("-62135596800") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck$, { bound: rt.Decimal.of("253402300799.999999999") }));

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

/** An instant, as exact seconds since 1970-01-01T00:00:00Z, from year 1 to year 9999, before URN Smith checks it */
export type UncheckedTimestamp = {
  seconds: UncheckedTimestampSeconds;
};

/**
 * An instant, as exact seconds since 1970-01-01T00:00:00Z, from year 1 to year 9999
 *
 * @intent Compares and adds instants exactly, whatever offset their text had
 * @see urn:urn-smith:core:definition:timestamp
 */
export const TimestampSchema: v.GenericSchema<unknown, Timestamp> = rt.define<Timestamp>("urn:urn-smith:core:definition:timestamp", rt.object({ seconds: TimestampSecondsSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["seconds"] }));

/**
 * The seconds of a duration, to the nanosecond
 *
 * @intent Keeps a duration within CEL's range
 * @see urn:urn-smith:core:definition:duration-seconds
 */
export type DurationSeconds = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:duration-seconds">;

/** The seconds of a duration, to the nanosecond, before URN Smith checks it */
export type UncheckedDurationSeconds = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:duration-seconds">>;

/**
 * The seconds of a duration, to the nanosecond
 *
 * @intent Keeps a duration within CEL's range
 * @see urn:urn-smith:core:definition:duration-seconds
 */
export const DurationSecondsSchema: v.GenericSchema<unknown, DurationSeconds> = rt.define<DurationSeconds>("urn:urn-smith:core:definition:duration-seconds", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("9") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("-315576000000") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck$, { bound: rt.Decimal.of("315576000000") }));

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

/** A length of time, as exact seconds, at most about 10000 years either way, before URN Smith checks it */
export type UncheckedDuration = {
  seconds: UncheckedDurationSeconds;
};

/**
 * A length of time, as exact seconds, at most about 10000 years either way
 *
 * @intent Adds to and subtracts from timestamps exactly
 * @see urn:urn-smith:core:definition:duration
 */
export const DurationSchema: v.GenericSchema<unknown, Duration> = rt.define<Duration>("urn:urn-smith:core:definition:duration", rt.object({ seconds: DurationSecondsSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["seconds"] }));

/**
 * An IANA time zone name, such as Europe/Paris, or a fixed offset, such as +02:00
 *
 * @intent Names the place whose calendar and clock a time is read in
 * @see urn:urn-smith:core:definition:zone
 */
export type Zone = string & v.Brand<"urn:urn-smith:core:definition:zone">;

/** An IANA time zone name, such as Europe/Paris, or a fixed offset, such as +02:00, before URN Smith checks it */
export type UncheckedZone = string & Partial<v.Brand<"urn:urn-smith:core:definition:zone">>;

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

/** A date text and the zone whose day it is, before URN Smith checks it */
export type UncheckedDateInput = {
  text: string;
  zone: UncheckedZone;
};

/**
 * A date text and the zone whose day it is
 *
 * @intent Types the input of date
 * @see urn:urn-smith:core:definition:date-input
 */
export const DateInputSchema: v.GenericSchema<unknown, DateInput> = rt.define<DateInput>("urn:urn-smith:core:definition:date-input", rt.object({ text: rt.string(), zone: ZoneSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["text", "zone"] }));

/**
 * Two date texts, such as 2026-12-31
 *
 * @intent Types the input of days-between
 * @see urn:urn-smith:core:definition:days-between-input
 */
export type DaysBetweenInputFields = {
  start: string;
  end: string;
};

/**
 * Two date texts, such as 2026-12-31
 *
 * @intent Types the input of days-between
 * @see urn:urn-smith:core:definition:days-between-input
 */
export type DaysBetweenInput = DaysBetweenInputFields & v.Brand<"urn:urn-smith:core:definition:days-between-input">;

/** Two date texts, such as 2026-12-31, before URN Smith checks it */
export type UncheckedDaysBetweenInput = {
  start: string;
  end: string;
};

/**
 * Two date texts, such as 2026-12-31
 *
 * @intent Types the input of days-between
 * @see urn:urn-smith:core:definition:days-between-input
 */
export const DaysBetweenInputSchema: v.GenericSchema<unknown, DaysBetweenInput> = rt.define<DaysBetweenInput>("urn:urn-smith:core:definition:days-between-input", rt.object({ start: rt.string(), end: rt.string() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["start", "end"] }));

/**
 * A date text, such as 2026-12-31, and a whole number of days, below zero to go back
 *
 * @intent Types the input of add-days
 * @see urn:urn-smith:core:definition:add-days-input
 */
export type AddDaysInputFields = {
  date: string;
  days: rt.Decimal;
};

/**
 * A date text, such as 2026-12-31, and a whole number of days, below zero to go back
 *
 * @intent Types the input of add-days
 * @see urn:urn-smith:core:definition:add-days-input
 */
export type AddDaysInput = AddDaysInputFields & v.Brand<"urn:urn-smith:core:definition:add-days-input">;

/** A date text, such as 2026-12-31, and a whole number of days, below zero to go back, before URN Smith checks it */
export type UncheckedAddDaysInput = {
  date: string;
  days: rt.Decimal;
};

/**
 * A date text, such as 2026-12-31, and a whole number of days, below zero to go back
 *
 * @intent Types the input of add-days
 * @see urn:urn-smith:core:definition:add-days-input
 */
export const AddDaysInputSchema: v.GenericSchema<unknown, AddDaysInput> = rt.define<AddDaysInput>("urn:urn-smith:core:definition:add-days-input", rt.object({ date: rt.string(), days: rt.decimal() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["date", "days"] }));

/**
 * A date text, such as 2026-12-31, a whole number of months, below zero to go back, and the choice for a day that the month does not have. last-day gives the last day of that month, first-of-next-month gives the first day of the month after it, and reject fails
 *
 * @intent Types the input of add-months
 * @see urn:urn-smith:core:definition:add-months-input
 */
export type AddMonthsInputFields = {
  date: string;
  months: rt.Decimal;
  "missing-day": string;
};

/**
 * A date text, such as 2026-12-31, a whole number of months, below zero to go back, and the choice for a day that the month does not have. last-day gives the last day of that month, first-of-next-month gives the first day of the month after it, and reject fails
 *
 * @intent Types the input of add-months
 * @see urn:urn-smith:core:definition:add-months-input
 */
export type AddMonthsInput = AddMonthsInputFields & v.Brand<"urn:urn-smith:core:definition:add-months-input">;

/** A date text, such as 2026-12-31, a whole number of months, below zero to go back, and the choice for a day that the month does not have. last-day gives the last day of that month, first-of-next-month gives the first day of the month after it, and reject fails, before URN Smith checks it */
export type UncheckedAddMonthsInput = {
  date: string;
  months: rt.Decimal;
  "missing-day": string;
};

/**
 * A date text, such as 2026-12-31, a whole number of months, below zero to go back, and the choice for a day that the month does not have. last-day gives the last day of that month, first-of-next-month gives the first day of the month after it, and reject fails
 *
 * @intent Types the input of add-months
 * @see urn:urn-smith:core:definition:add-months-input
 */
export const AddMonthsInputSchema: v.GenericSchema<unknown, AddMonthsInput> = rt.define<AddMonthsInput>("urn:urn-smith:core:definition:add-months-input", rt.object({ date: rt.string(), months: rt.decimal(), "missing-day": rt.string() }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["date", "months", "missing-day"] }));

/**
 * A timestamp and the zone to read it in
 *
 * @intent Types the input of parts, offset-at and format-time
 * @see urn:urn-smith:core:definition:zoned-time
 */
export type ZonedTimeFields = {
  at: Timestamp;
  zone: Zone;
};

/**
 * A timestamp and the zone to read it in
 *
 * @intent Types the input of parts, offset-at and format-time
 * @see urn:urn-smith:core:definition:zoned-time
 */
export type ZonedTime = ZonedTimeFields & v.Brand<"urn:urn-smith:core:definition:zoned-time">;

/** A timestamp and the zone to read it in, before URN Smith checks it */
export type UncheckedZonedTime = {
  at: UncheckedTimestamp;
  zone: UncheckedZone;
};

/**
 * A timestamp and the zone to read it in
 *
 * @intent Types the input of parts, offset-at and format-time
 * @see urn:urn-smith:core:definition:zoned-time
 */
export const ZonedTimeSchema: v.GenericSchema<unknown, ZonedTime> = rt.define<ZonedTime>("urn:urn-smith:core:definition:zoned-time", rt.object({ at: TimestampSchema, zone: ZoneSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["at", "zone"] }));

/**
 * A year from 1 to 9999
 *
 * @intent Bounds the year of a time
 * @see urn:urn-smith:core:definition:year
 */
export type Year = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:year">;

/** A year from 1 to 9999, before URN Smith checks it */
export type UncheckedYear = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:year">>;

/**
 * A year from 1 to 9999
 *
 * @intent Bounds the year of a time
 * @see urn:urn-smith:core:definition:year
 */
export const YearSchema: v.GenericSchema<unknown, Year> = rt.define<Year>("urn:urn-smith:core:definition:year", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck$, { bound: rt.Decimal.of("9999") }));

/**
 * A month from 1 for January to 12 for December
 *
 * @intent Numbers months from 1, as people do
 * @see urn:urn-smith:core:definition:month
 */
export type Month = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:month">;

/** A month from 1 for January to 12 for December, before URN Smith checks it */
export type UncheckedMonth = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:month">>;

/**
 * A month from 1 for January to 12 for December
 *
 * @intent Numbers months from 1, as people do
 * @see urn:urn-smith:core:definition:month
 */
export const MonthSchema: v.GenericSchema<unknown, Month> = rt.define<Month>("urn:urn-smith:core:definition:month", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck$, { bound: rt.Decimal.of("12") }));

/**
 * A day of the month from 1 to 31
 *
 * @intent Bounds the day of a time
 * @see urn:urn-smith:core:definition:day
 */
export type Day = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:day">;

/** A day of the month from 1 to 31, before URN Smith checks it */
export type UncheckedDay = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:day">>;

/**
 * A day of the month from 1 to 31
 *
 * @intent Bounds the day of a time
 * @see urn:urn-smith:core:definition:day
 */
export const DaySchema: v.GenericSchema<unknown, Day> = rt.define<Day>("urn:urn-smith:core:definition:day", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck$, { bound: rt.Decimal.of("31") }));

/**
 * An hour from 0 to 23
 *
 * @intent Bounds the hour of a time
 * @see urn:urn-smith:core:definition:hour
 */
export type Hour = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:hour">;

/** An hour from 0 to 23, before URN Smith checks it */
export type UncheckedHour = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:hour">>;

/**
 * An hour from 0 to 23
 *
 * @intent Bounds the hour of a time
 * @see urn:urn-smith:core:definition:hour
 */
export const HourSchema: v.GenericSchema<unknown, Hour> = rt.define<Hour>("urn:urn-smith:core:definition:hour", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("0") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck$, { bound: rt.Decimal.of("23") }));

/**
 * A minute from 0 to 59
 *
 * @intent Bounds the minute of a time
 * @see urn:urn-smith:core:definition:minute
 */
export type Minute = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:minute">;

/** A minute from 0 to 59, before URN Smith checks it */
export type UncheckedMinute = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:minute">>;

/**
 * A minute from 0 to 59
 *
 * @intent Bounds the minute of a time
 * @see urn:urn-smith:core:definition:minute
 */
export const MinuteSchema: v.GenericSchema<unknown, Minute> = rt.define<Minute>("urn:urn-smith:core:definition:minute", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("0") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck$, { bound: rt.Decimal.of("59") }));

/**
 * A second from 0 to less than 60, to the nanosecond
 *
 * @intent Bounds the second of a time, with no leap second
 * @see urn:urn-smith:core:definition:second
 */
export type Second = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:second">;

/** A second from 0 to less than 60, to the nanosecond, before URN Smith checks it */
export type UncheckedSecond = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:second">>;

/**
 * A second from 0 to less than 60, to the nanosecond
 *
 * @intent Bounds the second of a time, with no leap second
 * @see urn:urn-smith:core:definition:second
 */
export const SecondSchema: v.GenericSchema<unknown, Second> = rt.define<Second>("urn:urn-smith:core:definition:second", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("9") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("0") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck$, { bound: rt.Decimal.of("59.999999999") }));

/**
 * A day of the week from 1 for Monday to 7 for Sunday
 *
 * @intent Numbers weekdays as ISO 8601 does
 * @see urn:urn-smith:core:definition:weekday
 */
export type Weekday = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:weekday">;

/** A day of the week from 1 for Monday to 7 for Sunday, before URN Smith checks it */
export type UncheckedWeekday = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:weekday">>;

/**
 * A day of the week from 1 for Monday to 7 for Sunday
 *
 * @intent Numbers weekdays as ISO 8601 does
 * @see urn:urn-smith:core:definition:weekday
 */
export const WeekdaySchema: v.GenericSchema<unknown, Weekday> = rt.define<Weekday>("urn:urn-smith:core:definition:weekday", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck$, { bound: rt.Decimal.of("7") }));

/**
 * A day of the year from 1 to 366
 *
 * @intent Bounds the day of the year of a time
 * @see urn:urn-smith:core:definition:day-of-year
 */
export type DayOfYear = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:day-of-year">;

/** A day of the year from 1 to 366, before URN Smith checks it */
export type UncheckedDayOfYear = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:day-of-year">>;

/**
 * A day of the year from 1 to 366
 *
 * @intent Bounds the day of the year of a time
 * @see urn:urn-smith:core:definition:day-of-year
 */
export const DayOfYearSchema: v.GenericSchema<unknown, DayOfYear> = rt.define<DayOfYear>("urn:urn-smith:core:definition:day-of-year", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("1") }), rt.ruleCheck(atMostBoundRule, atMostBoundCheck$, { bound: rt.Decimal.of("366") }));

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

/** The calendar date and clock time of an instant in a zone, before URN Smith checks it */
export type UncheckedTimeParts = {
  year: UncheckedYear;
  month: UncheckedMonth;
  day: UncheckedDay;
  hour: UncheckedHour;
  minute: UncheckedMinute;
  second: UncheckedSecond;
  weekday: UncheckedWeekday;
  "day-of-year": UncheckedDayOfYear;
};

/**
 * The calendar date and clock time of an instant in a zone
 *
 * @intent Reads and builds calendar dates without a library of each target
 * @see urn:urn-smith:core:definition:time-parts
 */
export const TimePartsSchema: v.GenericSchema<unknown, TimeParts> = rt.define<TimeParts>("urn:urn-smith:core:definition:time-parts", rt.object({ year: YearSchema, month: MonthSchema, day: DaySchema, hour: HourSchema, minute: MinuteSchema, second: SecondSchema, weekday: WeekdaySchema, "day-of-year": DayOfYearSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["year", "month", "day", "hour", "minute", "second", "weekday", "day-of-year"] }));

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

/** The calendar date and clock time of an instant, and the zone they are in, before URN Smith checks it */
export type UncheckedFromPartsInput = {
  parts: UncheckedTimeParts;
  zone: UncheckedZone;
};

/**
 * The calendar date and clock time of an instant, and the zone they are in
 *
 * @intent Types the input of from-parts
 * @see urn:urn-smith:core:definition:from-parts-input
 */
export const FromPartsInputSchema: v.GenericSchema<unknown, FromPartsInput> = rt.define<FromPartsInput>("urn:urn-smith:core:definition:from-parts-input", rt.object({ parts: TimePartsSchema, zone: ZoneSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["parts", "zone"] }));

/**
 * The choice of an instant for a local time that a clock change skips or repeats. earlier and later name one of its two instants, compatible gives the later one of a skipped time and the earlier one of a repeated time, and reject fails
 *
 * @intent Names each choice as Temporal of JavaScript does
 * @see urn:urn-smith:core:definition:disambiguation
 */
export type Disambiguation = string & v.Brand<"urn:urn-smith:core:definition:disambiguation">;

/** The choice of an instant for a local time that a clock change skips or repeats. earlier and later name one of its two instants, compatible gives the later one of a skipped time and the earlier one of a repeated time, and reject fails, before URN Smith checks it */
export type UncheckedDisambiguation = string & Partial<v.Brand<"urn:urn-smith:core:definition:disambiguation">>;

/**
 * The choice of an instant for a local time that a clock change skips or repeats. earlier and later name one of its two instants, compatible gives the later one of a skipped time and the earlier one of a repeated time, and reject fails
 *
 * @intent Names each choice as Temporal of JavaScript does
 * @see urn:urn-smith:core:definition:disambiguation
 */
export const DisambiguationSchema: v.GenericSchema<unknown, Disambiguation> = rt.define<Disambiguation>("urn:urn-smith:core:definition:disambiguation", rt.string(), rt.ruleCheck(oneOfChoicesRule, oneOfChoicesCheck$, { choices: ["earlier", "later", "compatible", "reject"] }));

/**
 * The calendar date and clock time of an instant, the zone they are in, and the choice for a time that a clock change skips or repeats
 *
 * @intent Types the input of resolve-time
 * @see urn:urn-smith:core:definition:resolve-time-input
 */
export type ResolveTimeInputFields = {
  parts: TimeParts;
  zone: Zone;
  disambiguation: Disambiguation;
};

/**
 * The calendar date and clock time of an instant, the zone they are in, and the choice for a time that a clock change skips or repeats
 *
 * @intent Types the input of resolve-time
 * @see urn:urn-smith:core:definition:resolve-time-input
 */
export type ResolveTimeInput = ResolveTimeInputFields & v.Brand<"urn:urn-smith:core:definition:resolve-time-input">;

/** The calendar date and clock time of an instant, the zone they are in, and the choice for a time that a clock change skips or repeats, before URN Smith checks it */
export type UncheckedResolveTimeInput = {
  parts: UncheckedTimeParts;
  zone: UncheckedZone;
  disambiguation: UncheckedDisambiguation;
};

/**
 * The calendar date and clock time of an instant, the zone they are in, and the choice for a time that a clock change skips or repeats
 *
 * @intent Types the input of resolve-time
 * @see urn:urn-smith:core:definition:resolve-time-input
 */
export const ResolveTimeInputSchema: v.GenericSchema<unknown, ResolveTimeInput> = rt.define<ResolveTimeInput>("urn:urn-smith:core:definition:resolve-time-input", rt.object({ parts: TimePartsSchema, zone: ZoneSchema, disambiguation: DisambiguationSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["parts", "zone", "disambiguation"] }));

/**
 * How many times a local time occurs in its zone. A normal time occurs once, a skipped time never and a repeated time twice
 *
 * @intent Tells an app when a clock change moved a time
 * @see urn:urn-smith:core:definition:local-time-status
 */
export type LocalTimeStatus = string & v.Brand<"urn:urn-smith:core:definition:local-time-status">;

/** How many times a local time occurs in its zone. A normal time occurs once, a skipped time never and a repeated time twice, before URN Smith checks it */
export type UncheckedLocalTimeStatus = string & Partial<v.Brand<"urn:urn-smith:core:definition:local-time-status">>;

/**
 * How many times a local time occurs in its zone. A normal time occurs once, a skipped time never and a repeated time twice
 *
 * @intent Tells an app when a clock change moved a time
 * @see urn:urn-smith:core:definition:local-time-status
 */
export const LocalTimeStatusSchema: v.GenericSchema<unknown, LocalTimeStatus> = rt.define<LocalTimeStatus>("urn:urn-smith:core:definition:local-time-status", rt.string(), rt.ruleCheck(oneOfChoicesRule, oneOfChoicesCheck$, { choices: ["normal", "skipped", "repeated"] }));

/**
 * The instant of a local time, and whether the local time is normal, skipped or repeated
 *
 * @intent Types the result of resolve-time
 * @see urn:urn-smith:core:definition:resolved-time
 */
export type ResolvedTimeFields = {
  at: Timestamp;
  status: LocalTimeStatus;
};

/**
 * The instant of a local time, and whether the local time is normal, skipped or repeated
 *
 * @intent Types the result of resolve-time
 * @see urn:urn-smith:core:definition:resolved-time
 */
export type ResolvedTime = ResolvedTimeFields & v.Brand<"urn:urn-smith:core:definition:resolved-time">;

/** The instant of a local time, and whether the local time is normal, skipped or repeated, before URN Smith checks it */
export type UncheckedResolvedTime = {
  at: UncheckedTimestamp;
  status: UncheckedLocalTimeStatus;
};

/**
 * The instant of a local time, and whether the local time is normal, skipped or repeated
 *
 * @intent Types the result of resolve-time
 * @see urn:urn-smith:core:definition:resolved-time
 */
export const ResolvedTimeSchema: v.GenericSchema<unknown, ResolvedTime> = rt.define<ResolvedTime>("urn:urn-smith:core:definition:resolved-time", rt.object({ at: TimestampSchema, status: LocalTimeStatusSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["at", "status"] }));

/**
 * A number that a value is compared with
 *
 * @intent Types the bound of each bound rule
 * @see urn:urn-smith:core:definition:bound
 */
export type Bound = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:bound">;

/** A number that a value is compared with, before URN Smith checks it */
export type UncheckedBound = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:bound">>;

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

/** A number of characters, items or entries, 0 or more, before URN Smith checks it */
export type UncheckedCount = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:count">>;

/**
 * A number of characters, items or entries, 0 or more
 *
 * @intent Types the count of each size rule
 * @see urn:urn-smith:core:definition:count
 */
export const CountSchema: v.GenericSchema<unknown, Count> = rt.define<Count>("urn:urn-smith:core:definition:count", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("0") }));

/**
 * A number of digits after the point, 0 or more
 *
 * @intent Types the digits of scale
 * @see urn:urn-smith:core:definition:digits
 */
export type Digits = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:digits">;

/** A number of digits after the point, 0 or more, before URN Smith checks it */
export type UncheckedDigits = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:digits">>;

/**
 * A number of digits after the point, 0 or more
 *
 * @intent Types the digits of scale
 * @see urn:urn-smith:core:definition:digits
 */
export const DigitsSchema: v.GenericSchema<unknown, Digits> = rt.define<Digits>("urn:urn-smith:core:definition:digits", rt.decimal(), rt.ruleCheck(atMostFractionDigitsRule, atMostFractionDigitsCheck$, { digits: rt.Decimal.of("0") }), rt.ruleCheck(atLeastBoundRule, atLeastBoundCheck$, { bound: rt.Decimal.of("0") }));

/**
 * A number that a value is a multiple of, more than 0
 *
 * @intent Types the factor of multiple-of
 * @see urn:urn-smith:core:definition:factor
 */
export type Factor = rt.Decimal & v.Brand<"urn:urn-smith:core:definition:factor">;

/** A number that a value is a multiple of, more than 0, before URN Smith checks it */
export type UncheckedFactor = rt.Decimal & Partial<v.Brand<"urn:urn-smith:core:definition:factor">>;

/**
 * A number that a value is a multiple of, more than 0
 *
 * @intent Types the factor of multiple-of
 * @see urn:urn-smith:core:definition:factor
 */
export const FactorSchema: v.GenericSchema<unknown, Factor> = rt.define<Factor>("urn:urn-smith:core:definition:factor", rt.decimal(), rt.ruleCheck(moreThanBoundRule, moreThanBoundCheck$, { bound: rt.Decimal.of("0") }));

/**
 * The values that are allowed, each once
 *
 * @intent Types the choices of enum, all of the kind of the value
 * @see urn:urn-smith:core:definition:choices
 */
export interface Choices<T extends boolean | rt.Decimal | string> extends Array<T>, v.Brand<"urn:urn-smith:core:definition:choices"> {}

/** The values that are allowed, each once, before URN Smith checks it */
export interface UncheckedChoices<T extends boolean | rt.Decimal | string> extends Array<T>, Partial<v.Brand<"urn:urn-smith:core:definition:choices">> {}

/**
 * The values that are allowed, each once
 *
 * @intent Types the choices of enum, all of the kind of the value
 * @see urn:urn-smith:core:definition:choices
 */
export const choicesSchema = <T extends boolean | rt.Decimal | string>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, Choices<T>> =>
  rt.define<Choices<T>>("urn:urn-smith:core:definition:choices", rt.list(t), rt.ruleCheck(atLeastItemsRule, atLeastItemsCheck$, { count: rt.Decimal.of("1") }), rt.ruleCheck(distinctItemsRule, distinctItemsCheck$, {}));

/**
 * The names of properties of an object, each once, or none when each property is optional
 *
 * @intent Types the properties of required
 * @see urn:urn-smith:core:definition:property-names
 */
export type PropertyNames = string[] & v.Brand<"urn:urn-smith:core:definition:property-names">;

/** The names of properties of an object, each once, or none when each property is optional, before URN Smith checks it */
export type UncheckedPropertyNames = string[] & Partial<v.Brand<"urn:urn-smith:core:definition:property-names">>;

/**
 * The names of properties of an object, each once, or none when each property is optional
 *
 * @intent Types the properties of required
 * @see urn:urn-smith:core:definition:property-names
 */
export const PropertyNamesSchema: v.GenericSchema<unknown, PropertyNames> = rt.define<PropertyNames>("urn:urn-smith:core:definition:property-names", rt.list(rt.string()), rt.ruleCheck(distinctItemsRule, distinctItemsCheck$, {}));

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
export interface EnumInput<T extends boolean | rt.Decimal | string> extends EnumInputFields<T>, v.Brand<"urn:urn-smith:core:definition:enum-input"> {}

/** A value and the choices it must be one of, before URN Smith checks it */
export interface UncheckedEnumInput<T extends boolean | rt.Decimal | string> {
  value: T;
  choices: UncheckedChoices<T>;
}

/**
 * A value and the choices it must be one of
 *
 * @intent Types the input of the check of one-of-choices
 * @see urn:urn-smith:core:definition:enum-input
 */
export const enumInputSchema = <T extends boolean | rt.Decimal | string>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, EnumInput<T>> =>
  rt.define<EnumInput<T>>("urn:urn-smith:core:definition:enum-input", rt.object({ value: t, choices: choicesSchema(t) }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "choices"] }));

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

/** A decimal and the bound it is compared with, before URN Smith checks it */
export type UncheckedBoundInput = {
  value: rt.Decimal;
  bound: UncheckedBound;
};

/**
 * A decimal and the bound it is compared with
 *
 * @intent Types the input of the checks of the four bound rules
 * @see urn:urn-smith:core:definition:bound-input
 */
export const BoundInputSchema: v.GenericSchema<unknown, BoundInput> = rt.define<BoundInput>("urn:urn-smith:core:definition:bound-input", rt.object({ value: rt.decimal(), bound: BoundSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "bound"] }));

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

/** A decimal and the most digits it may have after the point, before URN Smith checks it */
export type UncheckedScaleInput = {
  value: rt.Decimal;
  digits: UncheckedDigits;
};

/**
 * A decimal and the most digits it may have after the point
 *
 * @intent Types the input of the check of at-most-fraction-digits
 * @see urn:urn-smith:core:definition:scale-input
 */
export const ScaleInputSchema: v.GenericSchema<unknown, ScaleInput> = rt.define<ScaleInput>("urn:urn-smith:core:definition:scale-input", rt.object({ value: rt.decimal(), digits: DigitsSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "digits"] }));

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

/** A decimal and the factor it must be a multiple of, before URN Smith checks it */
export type UncheckedMultipleInput = {
  value: rt.Decimal;
  factor: UncheckedFactor;
};

/**
 * A decimal and the factor it must be a multiple of
 *
 * @intent Types the input of the check of multiple-of-factor
 * @see urn:urn-smith:core:definition:multiple-input
 */
export const MultipleInputSchema: v.GenericSchema<unknown, MultipleInput> = rt.define<MultipleInput>("urn:urn-smith:core:definition:multiple-input", rt.object({ value: rt.decimal(), factor: FactorSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "factor"] }));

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

/** A text and a count of code points, before URN Smith checks it */
export type UncheckedLengthInput = {
  value: string;
  count: UncheckedCount;
};

/**
 * A text and a count of code points
 *
 * @intent Types the input of the checks of at-least-characters and at-most-characters
 * @see urn:urn-smith:core:definition:length-input
 */
export const LengthInputSchema: v.GenericSchema<unknown, LengthInput> = rt.define<LengthInput>("urn:urn-smith:core:definition:length-input", rt.object({ value: rt.string(), count: CountSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "count"] }));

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

/** A text and the regular expression that the whole text must match, before URN Smith checks it */
export type UncheckedPatternInput = {
  value: string;
  pattern: UncheckedRegex;
};

/**
 * A text and the regular expression that the whole text must match
 *
 * @intent Types the input of the check of matches-pattern
 * @see urn:urn-smith:core:definition:pattern-input
 */
export const PatternInputSchema: v.GenericSchema<unknown, PatternInput> = rt.define<PatternInput>("urn:urn-smith:core:definition:pattern-input", rt.object({ value: rt.string(), pattern: RegexSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "pattern"] }));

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

/** A text and the format it must have, before URN Smith checks it */
export type UncheckedFormatInput = {
  value: string;
  format: UncheckedFormatName;
};

/**
 * A text and the format it must have
 *
 * @intent Types the input of the check of standard-format
 * @see urn:urn-smith:core:definition:format-input
 */
export const FormatInputSchema: v.GenericSchema<unknown, FormatInput> = rt.define<FormatInput>("urn:urn-smith:core:definition:format-input", rt.object({ value: rt.string(), format: FormatNameSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "format"] }));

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
export interface ItemsInput<T> extends ItemsInputFields<T>, v.Brand<"urn:urn-smith:core:definition:items-input"> {}

/** A list and a count of items, before URN Smith checks it */
export interface UncheckedItemsInput<T> {
  value: UncheckedListOf<T>;
  count: UncheckedCount;
}

/**
 * A list and a count of items
 *
 * @intent Types the input of the checks of at-least-items and at-most-items
 * @see urn:urn-smith:core:definition:items-input
 */
export const itemsInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, ItemsInput<T>> =>
  rt.define<ItemsInput<T>>("urn:urn-smith:core:definition:items-input", rt.object({ value: listOfSchema(t), count: CountSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "count"] }));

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
export interface UniqueInput<T> extends UniqueInputFields<T>, v.Brand<"urn:urn-smith:core:definition:unique-input"> {}

/** A list whose items must differ, before URN Smith checks it */
export interface UncheckedUniqueInput<T> {
  value: UncheckedListOf<T>;
}

/**
 * A list whose items must differ
 *
 * @intent Types the input of the check of distinct-items
 * @see urn:urn-smith:core:definition:unique-input
 */
export const uniqueInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, UniqueInput<T>> =>
  rt.define<UniqueInput<T>>("urn:urn-smith:core:definition:unique-input", rt.object({ value: listOfSchema(t) }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value"] }));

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
export interface EntriesInput<T> extends EntriesInputFields<T>, v.Brand<"urn:urn-smith:core:definition:entries-input"> {}

/** A map and a count of entries, before URN Smith checks it */
export interface UncheckedEntriesInput<T> {
  value: UncheckedMapOf<T>;
  count: UncheckedCount;
}

/**
 * A map and a count of entries
 *
 * @intent Types the input of the checks of at-least-entries and at-most-entries
 * @see urn:urn-smith:core:definition:entries-input
 */
export const entriesInputSchema = <T>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, EntriesInput<T>> =>
  rt.define<EntriesInput<T>>("urn:urn-smith:core:definition:entries-input", rt.object({ value: mapOfSchema(t), count: CountSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "count"] }));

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
export interface RequiredInput<T extends object> extends RequiredInputFields<T>, v.Brand<"urn:urn-smith:core:definition:required-input"> {}

/** An object and the names of the properties it must have, before URN Smith checks it */
export interface UncheckedRequiredInput<T extends object> {
  value: T;
  properties: UncheckedPropertyNames;
}

/**
 * An object and the names of the properties it must have
 *
 * @intent Types the input of the check of required-properties
 * @see urn:urn-smith:core:definition:required-input
 */
export const requiredInputSchema = <T extends object>(t: v.GenericSchema<unknown, T>): v.GenericSchema<unknown, RequiredInput<T>> =>
  rt.define<RequiredInput<T>>("urn:urn-smith:core:definition:required-input", rt.object({ value: t, properties: PropertyNamesSchema }), rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "properties"] }));

export interface CoreImplementation {
  /**
   * The text with each code point mapped by Unicode simple case folding, from the Unicode version URN Smith pins
   *
   * @intent Compares texts without letter case, the same in every target
   * @see urn:urn-smith:core:operation:case-fold
   */
  caseFold(input: TextInputFields): string;
  /**
   * The SHA-256 of the UTF-8 bytes of the text, as 64 lowercase hexadecimal digits
   *
   * @intent Lets a rule check a checksum or a content address
   * @see urn:urn-smith:core:operation:sha256
   */
  sha256(input: TextInputFields): string;
  /**
   * The timestamp that an RFC 3339 date-time text in the years 0001 to 9999 names. Any other text fails
   *
   * @intent Reads instants from data, whatever their offset
   * @see urn:urn-smith:core:operation:timestamp-of
   */
  timestampOf(input: TextInputFields): UncheckedTimestamp;
  /**
   * The duration that a text such as 1h30m, -90s or 1.5h names, with the units h, m, s, ms, us and ns. Any other text fails
   *
   * @intent Writes lengths of time as people read them
   * @see urn:urn-smith:core:operation:duration-of
   */
  durationOf(input: TextInputFields): UncheckedDuration;
  /**
   * The timestamp of the start of the day that a date text names, in the zone
   *
   * @intent Turns a date into the instant its day starts where it is lived
   * @see urn:urn-smith:core:operation:date
   */
  date(input: DateInputFields): UncheckedTimestamp;
  /**
   * The number of days from the start date to the end date, by the calendar alone. The end date itself does not count, and the number is below zero when the end is earlier. A text that is not a date fails
   *
   * @intent Counts nights, ages and deadlines the same in every app, with no time zone
   * @see urn:urn-smith:core:operation:days-between
   */
  daysBetween(input: DaysBetweenInputFields): rt.Decimal;
  /**
   * The date that is a whole number of days after a date, or before it when the number is below zero. A text that is not a date, a part of a day, and a result outside the years 0001 to 9999 fail
   *
   * @intent Finds a due date or the next open day the same in every app, with no time zone
   * @see urn:urn-smith:core:operation:add-days
   */
  addDays(input: AddDaysInputFields): string;
  /**
   * The date with the same day a whole number of months later, or earlier when the number is below zero. 12 months are a year. A text that is not a date, a part of a month, a missing day with the choice reject, another choice, and a result outside the years 0001 to 9999 fail
   *
   * @intent Finds a birthday, a renewal or the end of a term the same in every app, with no time zone
   * @see urn:urn-smith:core:operation:add-months
   */
  addMonths(input: AddMonthsInputFields): string;
  /**
   * The calendar date and clock time of the timestamp in the zone, by the tz database URN Smith pins
   *
   * @intent Reads months, weekdays and hours where the time is lived
   * @see urn:urn-smith:core:operation:parts
   */
  parts(input: ZonedTimeFields): UncheckedTimeParts;
  /**
   * The timestamp of a calendar date and clock time in the zone. A time that does not exist or that happens twice in the zone fails
   *
   * @intent Builds instants such as one month later or the next Monday
   * @see urn:urn-smith:core:operation:from-parts
   */
  fromParts(input: FromPartsInputFields): UncheckedTimestamp;
  /**
   * The timestamp of a calendar date and clock time in the zone, also of a time that a clock change skips or repeats
   *
   * @intent Builds the instant of a booking, a reminder or a departure at a clock change, where from-parts fails
   * @see urn:urn-smith:core:operation:resolve-time
   */
  resolveTime(input: ResolveTimeInputFields): UncheckedResolvedTime;
  /**
   * The offset of the zone from UTC at the timestamp, above zero to the east, by the tz database URN Smith pins
   *
   * @intent Tells how far a local clock is from UTC at an instant
   * @see urn:urn-smith:core:operation:offset-at
   */
  offsetAt(input: ZonedTimeFields): UncheckedDuration;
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
   * True when the object has each of the properties
   *
   * @intent Checks the rule required-properties
   * @see urn:urn-smith:core:operation:required-properties-check
   */
  requiredPropertiesCheck<T extends object>(input: RequiredInputFields<T>): boolean;
}

const caseFold$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["text"] }))];

/**
 * The text with each code point mapped by Unicode simple case folding, from the Unicode version URN Smith pins
 *
 * @intent Compares texts without letter case, the same in every target
 * @see urn:urn-smith:core:operation:case-fold
 */
export function caseFold(input: TextInputFields): string {
  input = rt.received(TextInputSchema, input, "urn:urn-smith:core:operation:case-fold", ...caseFold$rules);
  return rt.returned(rt.string(), implementation.caseFold(input), "urn:urn-smith:core:operation:case-fold");
}

const sha256$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["text"] }))];

/**
 * The SHA-256 of the UTF-8 bytes of the text, as 64 lowercase hexadecimal digits
 *
 * @intent Lets a rule check a checksum or a content address
 * @see urn:urn-smith:core:operation:sha256
 */
export function sha256(input: TextInputFields): string {
  input = rt.received(TextInputSchema, input, "urn:urn-smith:core:operation:sha256", ...sha256$rules);
  return rt.returned(rt.string(), implementation.sha256(input), "urn:urn-smith:core:operation:sha256");
}

const timestampOf$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["text"] }))];

/**
 * The timestamp that an RFC 3339 date-time text in the years 0001 to 9999 names. Any other text fails
 *
 * @intent Reads instants from data, whatever their offset
 * @see urn:urn-smith:core:operation:timestamp-of
 */
export function timestampOf(input: TextInputFields): Timestamp {
  input = rt.received(TextInputSchema, input, "urn:urn-smith:core:operation:timestamp-of", ...timestampOf$rules);
  return rt.returned(TimestampSchema, implementation.timestampOf(input), "urn:urn-smith:core:operation:timestamp-of");
}

const durationOf$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["text"] }))];

/**
 * The duration that a text such as 1h30m, -90s or 1.5h names, with the units h, m, s, ms, us and ns. Any other text fails
 *
 * @intent Writes lengths of time as people read them
 * @see urn:urn-smith:core:operation:duration-of
 */
export function durationOf(input: TextInputFields): Duration {
  input = rt.received(TextInputSchema, input, "urn:urn-smith:core:operation:duration-of", ...durationOf$rules);
  return rt.returned(DurationSchema, implementation.durationOf(input), "urn:urn-smith:core:operation:duration-of");
}

const date$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["text", "zone"] }))];

/**
 * The timestamp of the start of the day that a date text names, in the zone
 *
 * @intent Turns a date into the instant its day starts where it is lived
 * @see urn:urn-smith:core:operation:date
 */
export function date(input: DateInputFields): Timestamp {
  input = rt.received(DateInputSchema, input, "urn:urn-smith:core:operation:date", ...date$rules);
  return rt.returned(TimestampSchema, implementation.date(input), "urn:urn-smith:core:operation:date");
}

const daysBetween$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["start", "end"] }))];

/**
 * The number of days from the start date to the end date, by the calendar alone. The end date itself does not count, and the number is below zero when the end is earlier. A text that is not a date fails
 *
 * @intent Counts nights, ages and deadlines the same in every app, with no time zone
 * @see urn:urn-smith:core:operation:days-between
 */
export function daysBetween(input: DaysBetweenInputFields): rt.Decimal {
  input = rt.received(DaysBetweenInputSchema, input, "urn:urn-smith:core:operation:days-between", ...daysBetween$rules);
  return rt.returned(rt.decimal(), implementation.daysBetween(input), "urn:urn-smith:core:operation:days-between");
}

const addDays$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["date", "days"] }))];

/**
 * The date that is a whole number of days after a date, or before it when the number is below zero. A text that is not a date, a part of a day, and a result outside the years 0001 to 9999 fail
 *
 * @intent Finds a due date or the next open day the same in every app, with no time zone
 * @see urn:urn-smith:core:operation:add-days
 */
export function addDays(input: AddDaysInputFields): string {
  input = rt.received(AddDaysInputSchema, input, "urn:urn-smith:core:operation:add-days", ...addDays$rules);
  return rt.returned(rt.string(), implementation.addDays(input), "urn:urn-smith:core:operation:add-days");
}

const addMonths$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["date", "months", "missing-day"] }))];

/**
 * The date with the same day a whole number of months later, or earlier when the number is below zero. 12 months are a year. A text that is not a date, a part of a month, a missing day with the choice reject, another choice, and a result outside the years 0001 to 9999 fail
 *
 * @intent Finds a birthday, a renewal or the end of a term the same in every app, with no time zone
 * @see urn:urn-smith:core:operation:add-months
 */
export function addMonths(input: AddMonthsInputFields): string {
  input = rt.received(AddMonthsInputSchema, input, "urn:urn-smith:core:operation:add-months", ...addMonths$rules);
  return rt.returned(rt.string(), implementation.addMonths(input), "urn:urn-smith:core:operation:add-months");
}

const parts$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["at", "zone"] }))];

/**
 * The calendar date and clock time of the timestamp in the zone, by the tz database URN Smith pins
 *
 * @intent Reads months, weekdays and hours where the time is lived
 * @see urn:urn-smith:core:operation:parts
 */
export function parts(input: ZonedTimeFields): TimeParts {
  input = rt.received(ZonedTimeSchema, input, "urn:urn-smith:core:operation:parts", ...parts$rules);
  return rt.returned(TimePartsSchema, implementation.parts(input), "urn:urn-smith:core:operation:parts");
}

const fromParts$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["parts", "zone"] }))];

/**
 * The timestamp of a calendar date and clock time in the zone. A time that does not exist or that happens twice in the zone fails
 *
 * @intent Builds instants such as one month later or the next Monday
 * @see urn:urn-smith:core:operation:from-parts
 */
export function fromParts(input: FromPartsInputFields): Timestamp {
  input = rt.received(FromPartsInputSchema, input, "urn:urn-smith:core:operation:from-parts", ...fromParts$rules);
  return rt.returned(TimestampSchema, implementation.fromParts(input), "urn:urn-smith:core:operation:from-parts");
}

const resolveTime$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["parts", "zone", "disambiguation"] }))];

/**
 * The timestamp of a calendar date and clock time in the zone, also of a time that a clock change skips or repeats
 *
 * @intent Builds the instant of a booking, a reminder or a departure at a clock change, where from-parts fails
 * @see urn:urn-smith:core:operation:resolve-time
 */
export function resolveTime(input: ResolveTimeInputFields): ResolvedTime {
  input = rt.received(ResolveTimeInputSchema, input, "urn:urn-smith:core:operation:resolve-time", ...resolveTime$rules);
  return rt.returned(ResolvedTimeSchema, implementation.resolveTime(input), "urn:urn-smith:core:operation:resolve-time");
}

const offsetAt$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["at", "zone"] }))];

/**
 * The offset of the zone from UTC at the timestamp, above zero to the east, by the tz database URN Smith pins
 *
 * @intent Tells how far a local clock is from UTC at an instant
 * @see urn:urn-smith:core:operation:offset-at
 */
export function offsetAt(input: ZonedTimeFields): Duration {
  input = rt.received(ZonedTimeSchema, input, "urn:urn-smith:core:operation:offset-at", ...offsetAt$rules);
  return rt.returned(DurationSchema, implementation.offsetAt(input), "urn:urn-smith:core:operation:offset-at");
}

const formatTime$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["at", "zone"] }))];

/**
 * The RFC 3339 text of the timestamp in the zone, with its offset and only the fraction digits it needs
 *
 * @intent Writes an instant into a text, such as a reference
 * @see urn:urn-smith:core:operation:format-time
 */
export function formatTime(input: ZonedTimeFields): string {
  input = rt.received(ZonedTimeSchema, input, "urn:urn-smith:core:operation:format-time", ...formatTime$rules);
  return rt.returned(rt.string(), implementation.formatTime(input), "urn:urn-smith:core:operation:format-time");
}

const oneOfChoicesCheck$input = enumInputSchema((rt.json("boolean", "decimal", "string") as v.GenericSchema<unknown, boolean | rt.Decimal | string>));

const oneOfChoicesCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "choices"] }))];

/**
 * True when the value is one of the choices
 *
 * @intent Checks the rule one-of-choices
 * @see urn:urn-smith:core:operation:one-of-choices-check
 */
export function oneOfChoicesCheck<T extends boolean | rt.Decimal | string>(input: EnumInputFields<T>): boolean {
  return oneOfChoicesCheck$(rt.received(oneOfChoicesCheck$input, input, "urn:urn-smith:core:operation:one-of-choices-check", ...oneOfChoicesCheck$rules) as unknown as EnumInputFields<T>);
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:one-of-choices-check
 */
export function oneOfChoicesCheck$<T extends boolean | rt.Decimal | string>(input: EnumInputFields<T>): boolean {
  return rt.returned(rt.boolean(), implementation.oneOfChoicesCheck(input), "urn:urn-smith:core:operation:one-of-choices-check");
}

const atLeastBoundCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "bound"] }))];

/**
 * True when the value is the bound or more
 *
 * @intent Checks the rule at-least-bound
 * @see urn:urn-smith:core:operation:at-least-bound-check
 */
export function atLeastBoundCheck(input: BoundInputFields): boolean {
  return atLeastBoundCheck$(rt.received(BoundInputSchema, input, "urn:urn-smith:core:operation:at-least-bound-check", ...atLeastBoundCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:at-least-bound-check
 */
export function atLeastBoundCheck$(input: BoundInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.atLeastBoundCheck(input), "urn:urn-smith:core:operation:at-least-bound-check");
}

const moreThanBoundCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "bound"] }))];

/**
 * True when the value is more than the bound
 *
 * @intent Checks the rule more-than-bound
 * @see urn:urn-smith:core:operation:more-than-bound-check
 */
export function moreThanBoundCheck(input: BoundInputFields): boolean {
  return moreThanBoundCheck$(rt.received(BoundInputSchema, input, "urn:urn-smith:core:operation:more-than-bound-check", ...moreThanBoundCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:more-than-bound-check
 */
export function moreThanBoundCheck$(input: BoundInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.moreThanBoundCheck(input), "urn:urn-smith:core:operation:more-than-bound-check");
}

const atMostBoundCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "bound"] }))];

/**
 * True when the value is the bound or less
 *
 * @intent Checks the rule at-most-bound
 * @see urn:urn-smith:core:operation:at-most-bound-check
 */
export function atMostBoundCheck(input: BoundInputFields): boolean {
  return atMostBoundCheck$(rt.received(BoundInputSchema, input, "urn:urn-smith:core:operation:at-most-bound-check", ...atMostBoundCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:at-most-bound-check
 */
export function atMostBoundCheck$(input: BoundInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.atMostBoundCheck(input), "urn:urn-smith:core:operation:at-most-bound-check");
}

const lessThanBoundCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "bound"] }))];

/**
 * True when the value is less than the bound
 *
 * @intent Checks the rule less-than-bound
 * @see urn:urn-smith:core:operation:less-than-bound-check
 */
export function lessThanBoundCheck(input: BoundInputFields): boolean {
  return lessThanBoundCheck$(rt.received(BoundInputSchema, input, "urn:urn-smith:core:operation:less-than-bound-check", ...lessThanBoundCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:less-than-bound-check
 */
export function lessThanBoundCheck$(input: BoundInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.lessThanBoundCheck(input), "urn:urn-smith:core:operation:less-than-bound-check");
}

const atMostFractionDigitsCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "digits"] }))];

/**
 * True when the value has at most the digits after the point
 *
 * @intent Checks the rule at-most-fraction-digits
 * @see urn:urn-smith:core:operation:at-most-fraction-digits-check
 */
export function atMostFractionDigitsCheck(input: ScaleInputFields): boolean {
  return atMostFractionDigitsCheck$(rt.received(ScaleInputSchema, input, "urn:urn-smith:core:operation:at-most-fraction-digits-check", ...atMostFractionDigitsCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:at-most-fraction-digits-check
 */
export function atMostFractionDigitsCheck$(input: ScaleInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.atMostFractionDigitsCheck(input), "urn:urn-smith:core:operation:at-most-fraction-digits-check");
}

const multipleOfFactorCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "factor"] }))];

/**
 * True when the value is a whole number of times the factor
 *
 * @intent Checks the rule multiple-of-factor
 * @see urn:urn-smith:core:operation:multiple-of-factor-check
 */
export function multipleOfFactorCheck(input: MultipleInputFields): boolean {
  return multipleOfFactorCheck$(rt.received(MultipleInputSchema, input, "urn:urn-smith:core:operation:multiple-of-factor-check", ...multipleOfFactorCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:multiple-of-factor-check
 */
export function multipleOfFactorCheck$(input: MultipleInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.multipleOfFactorCheck(input), "urn:urn-smith:core:operation:multiple-of-factor-check");
}

const atLeastCharactersCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "count"] }))];

/**
 * True when the text has the count of code points or more
 *
 * @intent Checks the rule at-least-characters
 * @see urn:urn-smith:core:operation:at-least-characters-check
 */
export function atLeastCharactersCheck(input: LengthInputFields): boolean {
  return atLeastCharactersCheck$(rt.received(LengthInputSchema, input, "urn:urn-smith:core:operation:at-least-characters-check", ...atLeastCharactersCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:at-least-characters-check
 */
export function atLeastCharactersCheck$(input: LengthInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.atLeastCharactersCheck(input), "urn:urn-smith:core:operation:at-least-characters-check");
}

const atMostCharactersCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "count"] }))];

/**
 * True when the text has the count of code points or fewer
 *
 * @intent Checks the rule at-most-characters
 * @see urn:urn-smith:core:operation:at-most-characters-check
 */
export function atMostCharactersCheck(input: LengthInputFields): boolean {
  return atMostCharactersCheck$(rt.received(LengthInputSchema, input, "urn:urn-smith:core:operation:at-most-characters-check", ...atMostCharactersCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:at-most-characters-check
 */
export function atMostCharactersCheck$(input: LengthInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.atMostCharactersCheck(input), "urn:urn-smith:core:operation:at-most-characters-check");
}

const matchesPatternCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "pattern"] }))];

/**
 * True when the whole text matches the regular expression, which the rule use writes as a literal
 *
 * @intent Checks the rule matches-pattern
 * @see urn:urn-smith:core:operation:matches-pattern-check
 */
export function matchesPatternCheck(input: PatternInputFields): boolean {
  return matchesPatternCheck$(rt.received(PatternInputSchema, input, "urn:urn-smith:core:operation:matches-pattern-check", ...matchesPatternCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:matches-pattern-check
 */
export function matchesPatternCheck$(input: PatternInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.matchesPatternCheck(input), "urn:urn-smith:core:operation:matches-pattern-check");
}

const standardFormatCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "format"] }))];

/**
 * True when the text has the standard format
 *
 * @intent Checks the rule standard-format
 * @see urn:urn-smith:core:operation:standard-format-check
 */
export function standardFormatCheck(input: FormatInputFields): boolean {
  return standardFormatCheck$(rt.received(FormatInputSchema, input, "urn:urn-smith:core:operation:standard-format-check", ...standardFormatCheck$rules));
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:standard-format-check
 */
export function standardFormatCheck$(input: FormatInputFields): boolean {
  return rt.returned(rt.boolean(), implementation.standardFormatCheck(input), "urn:urn-smith:core:operation:standard-format-check");
}

const atLeastItemsCheck$input = itemsInputSchema(rt.json());

const atLeastItemsCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "count"] }))];

/**
 * True when the list has the count of items or more
 *
 * @intent Checks the rule at-least-items
 * @see urn:urn-smith:core:operation:at-least-items-check
 */
export function atLeastItemsCheck<T>(input: ItemsInputFields<T>): boolean {
  return atLeastItemsCheck$(rt.received(atLeastItemsCheck$input, input, "urn:urn-smith:core:operation:at-least-items-check", ...atLeastItemsCheck$rules) as unknown as ItemsInputFields<T>);
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:at-least-items-check
 */
export function atLeastItemsCheck$<T>(input: ItemsInputFields<T>): boolean {
  return rt.returned(rt.boolean(), implementation.atLeastItemsCheck(input), "urn:urn-smith:core:operation:at-least-items-check");
}

const atMostItemsCheck$input = itemsInputSchema(rt.json());

const atMostItemsCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "count"] }))];

/**
 * True when the list has the count of items or fewer
 *
 * @intent Checks the rule at-most-items
 * @see urn:urn-smith:core:operation:at-most-items-check
 */
export function atMostItemsCheck<T>(input: ItemsInputFields<T>): boolean {
  return atMostItemsCheck$(rt.received(atMostItemsCheck$input, input, "urn:urn-smith:core:operation:at-most-items-check", ...atMostItemsCheck$rules) as unknown as ItemsInputFields<T>);
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:at-most-items-check
 */
export function atMostItemsCheck$<T>(input: ItemsInputFields<T>): boolean {
  return rt.returned(rt.boolean(), implementation.atMostItemsCheck(input), "urn:urn-smith:core:operation:at-most-items-check");
}

const distinctItemsCheck$input = uniqueInputSchema(rt.json());

const distinctItemsCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value"] }))];

/**
 * True when no item of the list occurs two times
 *
 * @intent Checks the rule distinct-items
 * @see urn:urn-smith:core:operation:distinct-items-check
 */
export function distinctItemsCheck<T>(input: UniqueInputFields<T>): boolean {
  return distinctItemsCheck$(rt.received(distinctItemsCheck$input, input, "urn:urn-smith:core:operation:distinct-items-check", ...distinctItemsCheck$rules) as unknown as UniqueInputFields<T>);
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:distinct-items-check
 */
export function distinctItemsCheck$<T>(input: UniqueInputFields<T>): boolean {
  return rt.returned(rt.boolean(), implementation.distinctItemsCheck(input), "urn:urn-smith:core:operation:distinct-items-check");
}

const atLeastEntriesCheck$input = entriesInputSchema(rt.json());

const atLeastEntriesCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "count"] }))];

/**
 * True when the map has the count of entries or more
 *
 * @intent Checks the rule at-least-entries
 * @see urn:urn-smith:core:operation:at-least-entries-check
 */
export function atLeastEntriesCheck<T>(input: EntriesInputFields<T>): boolean {
  return atLeastEntriesCheck$(rt.received(atLeastEntriesCheck$input, input, "urn:urn-smith:core:operation:at-least-entries-check", ...atLeastEntriesCheck$rules) as unknown as EntriesInputFields<T>);
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:at-least-entries-check
 */
export function atLeastEntriesCheck$<T>(input: EntriesInputFields<T>): boolean {
  return rt.returned(rt.boolean(), implementation.atLeastEntriesCheck(input), "urn:urn-smith:core:operation:at-least-entries-check");
}

const atMostEntriesCheck$input = entriesInputSchema(rt.json());

const atMostEntriesCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "count"] }))];

/**
 * True when the map has the count of entries or fewer
 *
 * @intent Checks the rule at-most-entries
 * @see urn:urn-smith:core:operation:at-most-entries-check
 */
export function atMostEntriesCheck<T>(input: EntriesInputFields<T>): boolean {
  return atMostEntriesCheck$(rt.received(atMostEntriesCheck$input, input, "urn:urn-smith:core:operation:at-most-entries-check", ...atMostEntriesCheck$rules) as unknown as EntriesInputFields<T>);
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:at-most-entries-check
 */
export function atMostEntriesCheck$<T>(input: EntriesInputFields<T>): boolean {
  return rt.returned(rt.boolean(), implementation.atMostEntriesCheck(input), "urn:urn-smith:core:operation:at-most-entries-check");
}

const requiredPropertiesCheck$input = requiredInputSchema((rt.json("object") as v.GenericSchema<unknown, object>));

const requiredPropertiesCheck$rules = [rt.rules(rt.ruleCheck(requiredPropertiesRule, requiredPropertiesCheck$, { properties: ["value", "properties"] }))];

/**
 * True when the object has each of the properties
 *
 * @intent Checks the rule required-properties
 * @see urn:urn-smith:core:operation:required-properties-check
 */
export function requiredPropertiesCheck<T extends object>(input: RequiredInputFields<T>): boolean {
  return requiredPropertiesCheck$(rt.received(requiredPropertiesCheck$input, input, "urn:urn-smith:core:operation:required-properties-check", ...requiredPropertiesCheck$rules) as unknown as RequiredInputFields<T>);
}

/**
 * The same operation for an input that is already parsed, which only the generated code calls
 *
 * @see urn:urn-smith:core:operation:required-properties-check
 */
export function requiredPropertiesCheck$<T extends object>(input: RequiredInputFields<T>): boolean {
  return rt.returned(rt.boolean(), implementation.requiredPropertiesCheck(input), "urn:urn-smith:core:operation:required-properties-check");
}
