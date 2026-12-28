import { Decimal } from "./runtime.ts";

export const CORE_CONTRACT: Record<string, unknown> = {
  "contract": {
    "namespace": "urn-smith",
    "domain": "core",
    "version": "0.1.0",
    "description": "The standard rules with their checks, the operations on time and text, and the definitions they need",
    "intent": "Gives each standard rule one meaning, declared once, so that every target checks it alike",
  },
  "uses": "none",
  "definitions": {
    "list-of": {
      "description": "A list whose items are values of t",
      "intent": "Types every list that a core operation takes or gives",
      "type": "array",
      "type-parameters": {
        "t": "any",
      },
      "items": "t",
      "rules": "none",
    },
    "map-of": {
      "description": "A map from strings to values of t",
      "intent": "Types every map that a core operation takes",
      "type": "map",
      "type-parameters": {
        "t": "any",
      },
      "keys": "string",
      "values": "t",
      "rules": "none",
    },
    "regex": {
      "description": "An I-Regexp (RFC 9485) that a whole string must match. It is always a literal of the contract",
      "intent": "Matches the same strings in every target, and never fails at run time for a bad pattern",
      "type": "string",
      "type-parameters": "none",
      "rules": "none",
    },
    "format-name": {
      "description": "The name of a standard text format",
      "intent": "Names a format by its standard, not by a hand-written pattern",
      "type": "string",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:one-of-choices": {
            "choices": [
              "date",
              "date-time",
              "time",
              "uuid",
              "email",
              "uri",
            ],
          },
        },
      ],
    },
    "text-input": {
      "description": "One text",
      "intent": "Types the input of each operation that takes one string",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "text": "string",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "text",
            ],
          },
        },
      ],
    },
    "timestamp": {
      "description": "An instant, as exact seconds since 1970-01-01T00:00:00Z, from year 1 to year 9999",
      "intent": "Compares and adds instants exactly, whatever offset their text had",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "seconds": "urn:urn-smith:core:definition:timestamp-seconds",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "seconds",
            ],
          },
        },
      ],
    },
    "timestamp-seconds": {
      "description": "The seconds of a timestamp, to the nanosecond",
      "intent": "Keeps a timestamp between 0001-01-01T00:00:00Z and 9999-12-31T23:59:59.999999999Z",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("9"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("-62135596800"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-most-bound": {
            "bound": Decimal.of("253402300799.999999999"),
          },
        },
      ],
    },
    "duration": {
      "description": "A length of time, as exact seconds, at most about 10000 years either way",
      "intent": "Adds to and subtracts from timestamps exactly",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "seconds": "urn:urn-smith:core:definition:duration-seconds",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "seconds",
            ],
          },
        },
      ],
    },
    "duration-seconds": {
      "description": "The seconds of a duration, to the nanosecond",
      "intent": "Keeps a duration within CEL's range",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("9"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("-315576000000"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-most-bound": {
            "bound": Decimal.of("315576000000"),
          },
        },
      ],
    },
    "zone": {
      "description": "An IANA time zone name, such as Europe/Paris, or a fixed offset, such as +02:00",
      "intent": "Names the place whose calendar and clock a time is read in",
      "type": "string",
      "type-parameters": "none",
      "rules": "none",
    },
    "date-input": {
      "description": "A date text and the zone whose day it is",
      "intent": "Types the input of date",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "text": "string",
        "zone": "urn:urn-smith:core:definition:zone",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "text",
              "zone",
            ],
          },
        },
      ],
    },
    "days-between-input": {
      "description": "Two date texts, such as 2026-12-31",
      "intent": "Types the input of days-between",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "start": "string",
        "end": "string",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "start",
              "end",
            ],
          },
        },
      ],
    },
    "add-days-input": {
      "description": "A date text, such as 2026-12-31, and a whole number of days, below zero to go back",
      "intent": "Types the input of add-days",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "date": "string",
        "days": "decimal",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "date",
              "days",
            ],
          },
        },
      ],
    },
    "add-months-input": {
      "description": "A date text, such as 2026-12-31, a whole number of months, below zero to go back, and the choice for a day that the month does not have. last-day gives the last day of that month, first-of-next-month gives the first day of the month after it, and reject fails",
      "intent": "Types the input of add-months",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "date": "string",
        "months": "decimal",
        "missing-day": "string",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "date",
              "months",
              "missing-day",
            ],
          },
        },
      ],
    },
    "zoned-time": {
      "description": "A timestamp and the zone to read it in",
      "intent": "Types the input of parts, offset-at and format-time",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "at": "urn:urn-smith:core:definition:timestamp",
        "zone": "urn:urn-smith:core:definition:zone",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "at",
              "zone",
            ],
          },
        },
      ],
    },
    "time-parts": {
      "description": "The calendar date and clock time of an instant in a zone",
      "intent": "Reads and builds calendar dates without a library of each target",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "year": "urn:urn-smith:core:definition:year",
        "month": "urn:urn-smith:core:definition:month",
        "day": "urn:urn-smith:core:definition:day",
        "hour": "urn:urn-smith:core:definition:hour",
        "minute": "urn:urn-smith:core:definition:minute",
        "second": "urn:urn-smith:core:definition:second",
        "weekday": "urn:urn-smith:core:definition:weekday",
        "day-of-year": "urn:urn-smith:core:definition:day-of-year",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "year",
              "month",
              "day",
              "hour",
              "minute",
              "second",
              "weekday",
              "day-of-year",
            ],
          },
        },
      ],
    },
    "year": {
      "description": "A year from 1 to 9999",
      "intent": "Bounds the year of a time",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("1"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-most-bound": {
            "bound": Decimal.of("9999"),
          },
        },
      ],
    },
    "month": {
      "description": "A month from 1 for January to 12 for December",
      "intent": "Numbers months from 1, as people do",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("1"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-most-bound": {
            "bound": Decimal.of("12"),
          },
        },
      ],
    },
    "day": {
      "description": "A day of the month from 1 to 31",
      "intent": "Bounds the day of a time",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("1"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-most-bound": {
            "bound": Decimal.of("31"),
          },
        },
      ],
    },
    "hour": {
      "description": "An hour from 0 to 23",
      "intent": "Bounds the hour of a time",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-most-bound": {
            "bound": Decimal.of("23"),
          },
        },
      ],
    },
    "minute": {
      "description": "A minute from 0 to 59",
      "intent": "Bounds the minute of a time",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-most-bound": {
            "bound": Decimal.of("59"),
          },
        },
      ],
    },
    "second": {
      "description": "A second from 0 to less than 60, to the nanosecond",
      "intent": "Bounds the second of a time, with no leap second",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("9"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-most-bound": {
            "bound": Decimal.of("59.999999999"),
          },
        },
      ],
    },
    "weekday": {
      "description": "A day of the week from 1 for Monday to 7 for Sunday",
      "intent": "Numbers weekdays as ISO 8601 does",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("1"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-most-bound": {
            "bound": Decimal.of("7"),
          },
        },
      ],
    },
    "day-of-year": {
      "description": "A day of the year from 1 to 366",
      "intent": "Bounds the day of the year of a time",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("1"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-most-bound": {
            "bound": Decimal.of("366"),
          },
        },
      ],
    },
    "from-parts-input": {
      "description": "The calendar date and clock time of an instant, and the zone they are in",
      "intent": "Types the input of from-parts",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "parts": "urn:urn-smith:core:definition:time-parts",
        "zone": "urn:urn-smith:core:definition:zone",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "parts",
              "zone",
            ],
          },
        },
      ],
    },
    "disambiguation": {
      "description": "The choice of an instant for a local time that a clock change skips or repeats. earlier and later name one of its two instants, compatible gives the later one of a skipped time and the earlier one of a repeated time, and reject fails",
      "intent": "Names each choice as Temporal of JavaScript does",
      "type": "string",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:one-of-choices": {
            "choices": [
              "earlier",
              "later",
              "compatible",
              "reject",
            ],
          },
        },
      ],
    },
    "resolve-time-input": {
      "description": "The calendar date and clock time of an instant, the zone they are in, and the choice for a time that a clock change skips or repeats",
      "intent": "Types the input of resolve-time",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "parts": "urn:urn-smith:core:definition:time-parts",
        "zone": "urn:urn-smith:core:definition:zone",
        "disambiguation": "urn:urn-smith:core:definition:disambiguation",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "parts",
              "zone",
              "disambiguation",
            ],
          },
        },
      ],
    },
    "local-time-status": {
      "description": "How many times a local time occurs in its zone. A normal time occurs once, a skipped time never and a repeated time twice",
      "intent": "Tells an app when a clock change moved a time",
      "type": "string",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:one-of-choices": {
            "choices": [
              "normal",
              "skipped",
              "repeated",
            ],
          },
        },
      ],
    },
    "resolved-time": {
      "description": "The instant of a local time, and whether the local time is normal, skipped or repeated",
      "intent": "Types the result of resolve-time",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "at": "urn:urn-smith:core:definition:timestamp",
        "status": "urn:urn-smith:core:definition:local-time-status",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "at",
              "status",
            ],
          },
        },
      ],
    },
    "bound": {
      "description": "A number that a value is compared with",
      "intent": "Types the bound of each bound rule",
      "type": "decimal",
      "type-parameters": "none",
      "rules": "none",
    },
    "count": {
      "description": "A number of characters, items or entries, 0 or more",
      "intent": "Types the count of each size rule",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("0"),
          },
        },
      ],
    },
    "digits": {
      "description": "A number of digits after the point, 0 or more",
      "intent": "Types the digits of scale",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-most-fraction-digits": {
            "digits": Decimal.of("0"),
          },
        },
        {
          "urn:urn-smith:core:rule:at-least-bound": {
            "bound": Decimal.of("0"),
          },
        },
      ],
    },
    "factor": {
      "description": "A number that a value is a multiple of, more than 0",
      "intent": "Types the factor of multiple-of",
      "type": "decimal",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:more-than-bound": {
            "bound": Decimal.of("0"),
          },
        },
      ],
    },
    "choices": {
      "description": "The values that are allowed, each once",
      "intent": "Types the choices of enum, all of the kind of the value",
      "type": "array",
      "type-parameters": {
        "t": [
          "boolean",
          "decimal",
          "string",
        ],
      },
      "items": "t",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-least-items": {
            "count": Decimal.of("1"),
          },
        },
        {
          "urn:urn-smith:core:rule:distinct-items": "none",
        },
      ],
    },
    "property-names": {
      "description": "The names of properties of an object, each once",
      "intent": "Types the properties of required",
      "type": "array",
      "type-parameters": "none",
      "items": "string",
      "rules": [
        {
          "urn:urn-smith:core:rule:at-least-items": {
            "count": Decimal.of("1"),
          },
        },
        {
          "urn:urn-smith:core:rule:distinct-items": "none",
        },
      ],
    },
    "enum-input": {
      "description": "A value and the choices it must be one of",
      "intent": "Types the input of the check of one-of-choices",
      "type": "object",
      "type-parameters": {
        "t": [
          "boolean",
          "decimal",
          "string",
        ],
      },
      "properties": {
        "value": "t",
        "choices": {
          "urn:urn-smith:core:definition:choices": {
            "t": "t",
          },
        },
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "choices",
            ],
          },
        },
      ],
    },
    "bound-input": {
      "description": "A decimal and the bound it is compared with",
      "intent": "Types the input of the checks of the four bound rules",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "value": "decimal",
        "bound": "urn:urn-smith:core:definition:bound",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "bound",
            ],
          },
        },
      ],
    },
    "scale-input": {
      "description": "A decimal and the most digits it may have after the point",
      "intent": "Types the input of the check of at-most-fraction-digits",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "value": "decimal",
        "digits": "urn:urn-smith:core:definition:digits",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "digits",
            ],
          },
        },
      ],
    },
    "multiple-input": {
      "description": "A decimal and the factor it must be a multiple of",
      "intent": "Types the input of the check of multiple-of-factor",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "value": "decimal",
        "factor": "urn:urn-smith:core:definition:factor",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "factor",
            ],
          },
        },
      ],
    },
    "length-input": {
      "description": "A text and a count of code points",
      "intent": "Types the input of the checks of at-least-characters and at-most-characters",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "value": "string",
        "count": "urn:urn-smith:core:definition:count",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "count",
            ],
          },
        },
      ],
    },
    "pattern-input": {
      "description": "A text and the regular expression that the whole text must match",
      "intent": "Types the input of the check of matches-pattern",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "value": "string",
        "pattern": "urn:urn-smith:core:definition:regex",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "pattern",
            ],
          },
        },
      ],
    },
    "format-input": {
      "description": "A text and the format it must have",
      "intent": "Types the input of the check of standard-format",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "value": "string",
        "format": "urn:urn-smith:core:definition:format-name",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "format",
            ],
          },
        },
      ],
    },
    "items-input": {
      "description": "A list and a count of items",
      "intent": "Types the input of the checks of at-least-items and at-most-items",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "value": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
        "count": "urn:urn-smith:core:definition:count",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "count",
            ],
          },
        },
      ],
    },
    "unique-input": {
      "description": "A list whose items must differ",
      "intent": "Types the input of the check of distinct-items",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "value": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
            ],
          },
        },
      ],
    },
    "entries-input": {
      "description": "A map and a count of entries",
      "intent": "Types the input of the checks of at-least-entries and at-most-entries",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "value": {
          "urn:urn-smith:core:definition:map-of": {
            "t": "t",
          },
        },
        "count": "urn:urn-smith:core:definition:count",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "count",
            ],
          },
        },
      ],
    },
    "required-input": {
      "description": "An object and the names of the properties it must have",
      "intent": "Types the input of the check of required-properties",
      "type": "object",
      "type-parameters": {
        "t": [
          "object",
        ],
      },
      "properties": {
        "value": "t",
        "properties": "urn:urn-smith:core:definition:property-names",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "properties",
            ],
          },
        },
      ],
    },
  },
  "rules": {
    "one-of-choices": {
      "description": "The value is one of the choices",
      "intent": "States every value allowed, when the list is short and fixed",
      "applies-to": [
        "boolean",
        "decimal",
        "string",
      ],
      "check": "urn:urn-smith:core:operation:one-of-choices-check",
      "failure-message": "Must be one of {choices}",
      "fix": "Use one of {choices}",
      "severity": "error",
    },
    "at-least-bound": {
      "description": "The value is the bound or more",
      "intent": "States the lowest value allowed",
      "applies-to": [
        "decimal",
      ],
      "check": "urn:urn-smith:core:operation:at-least-bound-check",
      "failure-message": "Must be at least {bound}",
      "fix": "Use {bound} or more",
      "severity": "error",
    },
    "more-than-bound": {
      "description": "The value is more than the bound",
      "intent": "States a lower limit that the value never reaches",
      "applies-to": [
        "decimal",
      ],
      "check": "urn:urn-smith:core:operation:more-than-bound-check",
      "failure-message": "Must be more than {bound}",
      "fix": "Use a number more than {bound}",
      "severity": "error",
    },
    "at-most-bound": {
      "description": "The value is the bound or less",
      "intent": "States the highest value allowed",
      "applies-to": [
        "decimal",
      ],
      "check": "urn:urn-smith:core:operation:at-most-bound-check",
      "failure-message": "Must be at most {bound}",
      "fix": "Use {bound} or less",
      "severity": "error",
    },
    "less-than-bound": {
      "description": "The value is less than the bound",
      "intent": "States an upper limit that the value never reaches",
      "applies-to": [
        "decimal",
      ],
      "check": "urn:urn-smith:core:operation:less-than-bound-check",
      "failure-message": "Must be less than {bound}",
      "fix": "Use a number less than {bound}",
      "severity": "error",
    },
    "at-most-fraction-digits": {
      "description": "The value has at most the digits after the point",
      "intent": "States whole numbers with 0, and amounts such as cents with 2",
      "applies-to": [
        "decimal",
      ],
      "check": "urn:urn-smith:core:operation:at-most-fraction-digits-check",
      "failure-message": "Must have at most {digits} digits after the point",
      "fix": "Round the number to {digits} digits after the point",
      "severity": "error",
    },
    "multiple-of-factor": {
      "description": "The value is a whole number of times the factor",
      "intent": "States steps, such as quantities sold in fives",
      "applies-to": [
        "decimal",
      ],
      "check": "urn:urn-smith:core:operation:multiple-of-factor-check",
      "failure-message": "Must be a multiple of {factor}",
      "fix": "Use a multiple of {factor}",
      "severity": "error",
    },
    "at-least-characters": {
      "description": "The text has the count of code points or more",
      "intent": "States the shortest text allowed",
      "applies-to": [
        "string",
      ],
      "check": "urn:urn-smith:core:operation:at-least-characters-check",
      "failure-message": "Must have {count} or more characters",
      "fix": "Write {count} or more characters",
      "severity": "error",
    },
    "at-most-characters": {
      "description": "The text has the count of code points or fewer",
      "intent": "States the longest text allowed",
      "applies-to": [
        "string",
      ],
      "check": "urn:urn-smith:core:operation:at-most-characters-check",
      "failure-message": "Must have {count} or fewer characters",
      "fix": "Shorten the text to {count} or fewer characters",
      "severity": "error",
    },
    "matches-pattern": {
      "description": "The whole text matches the regular expression, which the rule use writes as a literal",
      "intent": "States the form of a text, the same way in every language",
      "applies-to": [
        "string",
      ],
      "check": "urn:urn-smith:core:operation:matches-pattern-check",
      "failure-message": "Must match {pattern}",
      "fix": "Change the text so that all of it matches {pattern}",
      "severity": "error",
    },
    "standard-format": {
      "description": "The text has the standard format",
      "intent": "States a date, a time, a UUID, an email address or a URI by its standard, not by a hand-written pattern",
      "applies-to": [
        "string",
      ],
      "check": "urn:urn-smith:core:operation:standard-format-check",
      "failure-message": "Must be a {format}",
      "fix": "Write a valid {format}",
      "severity": "error",
    },
    "at-least-items": {
      "description": "The list has the count of items or more",
      "intent": "States the fewest items allowed",
      "applies-to": [
        "array",
      ],
      "check": "urn:urn-smith:core:operation:at-least-items-check",
      "failure-message": "Must have {count} or more items",
      "fix": "Add items until there are {count} or more",
      "severity": "error",
    },
    "at-most-items": {
      "description": "The list has the count of items or fewer",
      "intent": "States the most items allowed",
      "applies-to": [
        "array",
      ],
      "check": "urn:urn-smith:core:operation:at-most-items-check",
      "failure-message": "Must have {count} or fewer items",
      "fix": "Remove items until there are {count} or fewer",
      "severity": "error",
    },
    "distinct-items": {
      "description": "No item of the list occurs two times",
      "intent": "States a list that is a set",
      "applies-to": [
        "array",
      ],
      "check": "urn:urn-smith:core:operation:distinct-items-check",
      "failure-message": "Must not have an item two times",
      "fix": "Remove each item that repeats another",
      "severity": "error",
    },
    "at-least-entries": {
      "description": "The map has the count of entries or more",
      "intent": "States the fewest entries allowed",
      "applies-to": [
        "map",
      ],
      "check": "urn:urn-smith:core:operation:at-least-entries-check",
      "failure-message": "Must have {count} or more entries",
      "fix": "Add entries until there are {count} or more",
      "severity": "error",
    },
    "at-most-entries": {
      "description": "The map has the count of entries or fewer",
      "intent": "States the most entries allowed",
      "applies-to": [
        "map",
      ],
      "check": "urn:urn-smith:core:operation:at-most-entries-check",
      "failure-message": "Must have {count} or fewer entries",
      "fix": "Remove entries until there are {count} or fewer",
      "severity": "error",
    },
    "required-properties": {
      "description": "The object has each of the properties",
      "intent": "States which properties every value has; every other property may be absent",
      "applies-to": [
        "object",
      ],
      "check": "urn:urn-smith:core:operation:required-properties-check",
      "failure-message": "Must have {properties}",
      "fix": "Add each property of {properties}",
      "severity": "error",
    },
    "value-fits-type": {
      "description": "The value has the kind that its type names",
      "intent": "Names the problem of a value of the wrong kind, which the parse of each type refuses",
      "applies-to": "none",
      "check": "none",
      "failure-message": "Must be a value of its type",
      "fix": "Use a value of the type",
      "severity": "error",
    },
    "known-key": {
      "description": "The object has no key that its definition does not list",
      "intent": "Names the problem of a key that the definition of an object does not list",
      "applies-to": "none",
      "check": "none",
      "failure-message": "Must not be here",
      "fix": "Remove the key",
      "severity": "error",
    },
  },
  "operations": {
    "case-fold": {
      "description": "The text with each code point mapped by Unicode simple case folding, from the Unicode version URN Smith pins",
      "intent": "Compares texts without letter case, the same in every target",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:text-input",
      "outputs": [
        {
          "result": {
            "value": "string",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "sha256": {
      "description": "The SHA-256 of the UTF-8 bytes of the text, as 64 lowercase hexadecimal digits",
      "intent": "Lets a rule check a checksum or a content address",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:text-input",
      "outputs": [
        {
          "result": {
            "value": "string",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "timestamp-of": {
      "description": "The timestamp that an RFC 3339 date-time text names. Any other text fails",
      "intent": "Reads instants from data, whatever their offset",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:text-input",
      "outputs": [
        {
          "result": {
            "value": "urn:urn-smith:core:definition:timestamp",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "duration-of": {
      "description": "The duration that a text such as 1h30m, -90s or 1.5h names, with the units h, m, s, ms, us and ns. Any other text fails",
      "intent": "Writes lengths of time as people read them",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:text-input",
      "outputs": [
        {
          "result": {
            "value": "urn:urn-smith:core:definition:duration",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "date": {
      "description": "The timestamp of the start of the day that a date text names, in the zone",
      "intent": "Turns a date into the instant its day starts where it is lived",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:date-input",
      "outputs": [
        {
          "result": {
            "value": "urn:urn-smith:core:definition:timestamp",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "days-between": {
      "description": "The number of days from the start date to the end date, by the calendar alone. The end date itself does not count, and the number is below zero when the end is earlier. A text that is not a date fails",
      "intent": "Counts nights, ages and deadlines the same in every app, with no time zone",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:days-between-input",
      "outputs": [
        {
          "result": {
            "value": "decimal",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "add-days": {
      "description": "The date that is a whole number of days after a date, or before it when the number is below zero. A text that is not a date, a part of a day, and a result outside the years 0000 to 9999 fail",
      "intent": "Finds a due date or the next open day the same in every app, with no time zone",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:add-days-input",
      "outputs": [
        {
          "result": {
            "value": "string",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "add-months": {
      "description": "The date with the same day a whole number of months later, or earlier when the number is below zero. 12 months are a year. A text that is not a date, a part of a month, a missing day with the choice reject, another choice, and a result outside the years 0000 to 9999 fail",
      "intent": "Finds a birthday, a renewal or the end of a term the same in every app, with no time zone",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:add-months-input",
      "outputs": [
        {
          "result": {
            "value": "string",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "parts": {
      "description": "The calendar date and clock time of the timestamp in the zone, by the tz database URN Smith pins",
      "intent": "Reads months, weekdays and hours where the time is lived",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:zoned-time",
      "outputs": [
        {
          "result": {
            "value": "urn:urn-smith:core:definition:time-parts",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "from-parts": {
      "description": "The timestamp of a calendar date and clock time in the zone. A time that does not exist or that happens twice in the zone fails",
      "intent": "Builds instants such as one month later or the next Monday",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:from-parts-input",
      "outputs": [
        {
          "result": {
            "value": "urn:urn-smith:core:definition:timestamp",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "resolve-time": {
      "description": "The timestamp of a calendar date and clock time in the zone, also of a time that a clock change skips or repeats",
      "intent": "Builds the instant of a booking, a reminder or a departure at a clock change, where from-parts fails",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:resolve-time-input",
      "outputs": [
        {
          "result": {
            "value": "urn:urn-smith:core:definition:resolved-time",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "offset-at": {
      "description": "The offset of the zone from UTC at the timestamp, above zero to the east, by the tz database URN Smith pins",
      "intent": "Tells how far a local clock is from UTC at an instant",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:zoned-time",
      "outputs": [
        {
          "result": {
            "value": "urn:urn-smith:core:definition:duration",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "format-time": {
      "description": "The RFC 3339 text of the timestamp in the zone, with its offset and only the fraction digits it needs",
      "intent": "Writes an instant into a text, such as a reference",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:zoned-time",
      "outputs": [
        {
          "result": {
            "value": "string",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "one-of-choices-check": {
      "description": "True when the value is one of the choices",
      "intent": "Checks the rule one-of-choices",
      "type-parameters": {
        "t": [
          "boolean",
          "decimal",
          "string",
        ],
      },
      "input": {
        "urn:urn-smith:core:definition:enum-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "at-least-bound-check": {
      "description": "True when the value is the bound or more",
      "intent": "Checks the rule at-least-bound",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:bound-input",
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "more-than-bound-check": {
      "description": "True when the value is more than the bound",
      "intent": "Checks the rule more-than-bound",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:bound-input",
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "at-most-bound-check": {
      "description": "True when the value is the bound or less",
      "intent": "Checks the rule at-most-bound",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:bound-input",
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "less-than-bound-check": {
      "description": "True when the value is less than the bound",
      "intent": "Checks the rule less-than-bound",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:bound-input",
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "at-most-fraction-digits-check": {
      "description": "True when the value has at most the digits after the point",
      "intent": "Checks the rule at-most-fraction-digits",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:scale-input",
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "multiple-of-factor-check": {
      "description": "True when the value is a whole number of times the factor",
      "intent": "Checks the rule multiple-of-factor",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:multiple-input",
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "at-least-characters-check": {
      "description": "True when the text has the count of code points or more",
      "intent": "Checks the rule at-least-characters",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:length-input",
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "at-most-characters-check": {
      "description": "True when the text has the count of code points or fewer",
      "intent": "Checks the rule at-most-characters",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:length-input",
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "matches-pattern-check": {
      "description": "True when the whole text matches the regular expression, which the rule use writes as a literal",
      "intent": "Checks the rule matches-pattern",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:pattern-input",
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "standard-format-check": {
      "description": "True when the text has the standard format",
      "intent": "Checks the rule standard-format",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:format-input",
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "at-least-items-check": {
      "description": "True when the list has the count of items or more",
      "intent": "Checks the rule at-least-items",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:items-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "at-most-items-check": {
      "description": "True when the list has the count of items or fewer",
      "intent": "Checks the rule at-most-items",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:items-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "distinct-items-check": {
      "description": "True when no item of the list occurs two times",
      "intent": "Checks the rule distinct-items",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:unique-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "at-least-entries-check": {
      "description": "True when the map has the count of entries or more",
      "intent": "Checks the rule at-least-entries",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:entries-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "at-most-entries-check": {
      "description": "True when the map has the count of entries or fewer",
      "intent": "Checks the rule at-most-entries",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:entries-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
    "required-properties-check": {
      "description": "True when the object has each of the properties",
      "intent": "Checks the rule required-properties",
      "type-parameters": {
        "t": [
          "object",
        ],
      },
      "input": {
        "urn:urn-smith:core:definition:required-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "boolean",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
    },
  },
};
