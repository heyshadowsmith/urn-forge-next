import { Decimal } from "./runtime.ts";

export const CORE_CONTRACT: Record<string, unknown> = {
  "contract": {
    "namespace": "urn-smith",
    "domain": "core",
    "version": "0.1.0",
    "description": "The operations that every body is built from, the standard rules, and the definitions they need",
    "intent": "Gives each construct of the rule language one meaning, declared once, so that every target computes it alike",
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
    "one-value": {
      "description": "One value of t",
      "intent": "Types the input of each operation that takes one value",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "value": "t",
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
    "pair": {
      "description": "Two values of t, left and right",
      "intent": "Types the input of each operation that takes two values of one type",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "left": "t",
        "right": "t",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "left",
              "right",
            ],
          },
        },
      ],
    },
    "if-input": {
      "description": "A condition, the value when it holds, and the value when it does not",
      "intent": "Types the input of if",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "condition": "boolean",
        "then": "t",
        "else": "t",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "condition",
              "then",
              "else",
            ],
          },
        },
      ],
    },
    "rounding-mode": {
      "description": "How a result is rounded to its scale",
      "intent": "Makes every rounding say which way it goes",
      "type": "string",
      "type-parameters": "none",
      "rules": [
        {
          "urn:urn-smith:core:rule:one-of-choices": {
            "choices": [
              "down",
              "up",
              "floor",
              "ceiling",
              "half-up",
              "half-even",
            ],
          },
        },
      ],
    },
    "result-scale": {
      "description": "The number of digits after the point of a rounded result, from 0 to 10000",
      "intent": "Bounds the work of divide and square-root",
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
            "bound": Decimal.of("10000"),
          },
        },
      ],
    },
    "exponent": {
      "description": "A whole power, from 0 to 10000",
      "intent": "Bounds the work of power",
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
            "bound": Decimal.of("10000"),
          },
        },
      ],
    },
    "divide-input": {
      "description": "A dividend, a divisor, the scale of the result and its rounding mode",
      "intent": "Types the input of divide",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "dividend": "decimal",
        "divisor": "decimal",
        "scale": "urn:urn-smith:core:definition:result-scale",
        "mode": "urn:urn-smith:core:definition:rounding-mode",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "dividend",
              "divisor",
              "scale",
              "mode",
            ],
          },
        },
      ],
    },
    "round-input": {
      "description": "A value, the scale of the result and its rounding mode",
      "intent": "Types the input of round and square-root",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "value": "decimal",
        "scale": "urn:urn-smith:core:definition:result-scale",
        "mode": "urn:urn-smith:core:definition:rounding-mode",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "value",
              "scale",
              "mode",
            ],
          },
        },
      ],
    },
    "power-input": {
      "description": "A base and a whole exponent",
      "intent": "Types the input of power",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "base": "decimal",
        "exponent": "urn:urn-smith:core:definition:exponent",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "base",
              "exponent",
            ],
          },
        },
      ],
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
    "slice-input": {
      "description": "A text and the positions where a part of it starts and ends",
      "intent": "Types the input of slice",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "text": "string",
        "from": "decimal",
        "to": "decimal",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "text",
              "from",
              "to",
            ],
          },
        },
      ],
    },
    "matches-input": {
      "description": "A text and the regular expression it must match",
      "intent": "Types the input of matches",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "text": "string",
        "regex": "urn:urn-smith:core:definition:regex",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "text",
              "regex",
            ],
          },
        },
      ],
    },
    "has-format-input": {
      "description": "A text and the format it must have",
      "intent": "Types the input of has-format",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "text": "string",
        "format": "urn:urn-smith:core:definition:format-name",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "text",
              "format",
            ],
          },
        },
      ],
    },
    "part-input": {
      "description": "A text and a part to look for in it",
      "intent": "Types the input of starts-with, ends-with and contains-text",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "text": "string",
        "part": "string",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "text",
              "part",
            ],
          },
        },
      ],
    },
    "list-input": {
      "description": "A list",
      "intent": "Types the input of each operation that takes one list",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "list": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "list",
            ],
          },
        },
      ],
    },
    "at-input": {
      "description": "A list and the position of one item, from 0",
      "intent": "Types the input of at",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "list": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
        "index": "decimal",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "list",
              "index",
            ],
          },
        },
      ],
    },
    "append-input": {
      "description": "A list and one more item",
      "intent": "Types the input of append",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "list": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
        "item": "t",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "list",
              "item",
            ],
          },
        },
      ],
    },
    "item-input": {
      "description": "A list and a value to look for in it",
      "intent": "Types the input of contains-item",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "list": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
        "item": "t",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "list",
              "item",
            ],
          },
        },
      ],
    },
    "reduce-input": {
      "description": "A list, a start value, and a step that gives the next total from the total so far and an item",
      "intent": "Types the input of reduce",
      "type": "object",
      "type-parameters": {
        "t": "any",
        "a": "any",
      },
      "properties": {
        "list": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
        "start": "a",
        "step": {
          "function": {
            "takes": {
              "total": "a",
              "item": "t",
            },
            "gives": "a",
          },
        },
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "list",
              "start",
              "step",
            ],
          },
        },
      ],
    },
    "test-input": {
      "description": "A list and a test of each item",
      "intent": "Types the input of all, exists, count and filter",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "list": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
        "holds": {
          "function": {
            "takes": {
              "item": "t",
            },
            "gives": "boolean",
          },
        },
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "list",
              "holds",
            ],
          },
        },
      ],
    },
    "sum-input": {
      "description": "A list and the number that each item adds",
      "intent": "Types the input of sum",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "list": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
        "of": {
          "function": {
            "takes": {
              "item": "t",
            },
            "gives": "decimal",
          },
        },
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "list",
              "of",
            ],
          },
        },
      ],
    },
    "transform-input": {
      "description": "A list and the value that each item becomes",
      "intent": "Types the input of transform",
      "type": "object",
      "type-parameters": {
        "t": "any",
        "u": "any",
      },
      "properties": {
        "list": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
        "gives": {
          "function": {
            "takes": {
              "item": "t",
            },
            "gives": "u",
          },
        },
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "list",
              "gives",
            ],
          },
        },
      ],
    },
    "descendants-input": {
      "description": "A root value, the names of the properties that hold its children, and the names of those that hold a map of children",
      "intent": "Types the input of descendants",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "root": "t",
        "children": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "string",
          },
        },
        "maps": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "string",
          },
        },
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "root",
              "children",
            ],
          },
        },
      ],
    },
    "link": {
      "description": "A pair of keys that a chain of links joins",
      "intent": "Types each pair that reaches gives",
      "type": "object",
      "type-parameters": {
        "k": [
          "decimal",
          "string",
        ],
      },
      "properties": {
        "from": "k",
        "to": "k",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "from",
              "to",
            ],
          },
        },
      ],
    },
    "reaches-input": {
      "description": "A list of links, and the key that each link starts from and goes to",
      "intent": "Types the input of reaches",
      "type": "object",
      "type-parameters": {
        "t": "any",
        "k": [
          "decimal",
          "string",
        ],
      },
      "properties": {
        "links": {
          "urn:urn-smith:core:definition:list-of": {
            "t": "t",
          },
        },
        "from": {
          "function": {
            "takes": {
              "item": "t",
            },
            "gives": "k",
          },
        },
        "to": {
          "function": {
            "takes": {
              "item": "t",
            },
            "gives": "k",
          },
        },
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "links",
              "from",
              "to",
            ],
          },
        },
      ],
    },
    "map-input": {
      "description": "A map",
      "intent": "Types the input of entries",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "map": {
          "urn:urn-smith:core:definition:map-of": {
            "t": "t",
          },
        },
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "map",
            ],
          },
        },
      ],
    },
    "entry": {
      "description": "One key of a map with its value",
      "intent": "Types each item that entries gives",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "key": "string",
        "value": "t",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "key",
              "value",
            ],
          },
        },
      ],
    },
    "key-input": {
      "description": "A map and a key",
      "intent": "Types the input of has-key and get",
      "type": "object",
      "type-parameters": {
        "t": "any",
      },
      "properties": {
        "map": {
          "urn:urn-smith:core:definition:map-of": {
            "t": "t",
          },
        },
        "key": "string",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "map",
              "key",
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
    "zoned-time": {
      "description": "A timestamp and the zone to read it in",
      "intent": "Types the input of parts and format-time",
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
    "shift-input": {
      "description": "A timestamp and a duration",
      "intent": "Types the input of later",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "at": "urn:urn-smith:core:definition:timestamp",
        "by": "urn:urn-smith:core:definition:duration",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "at",
              "by",
            ],
          },
        },
      ],
    },
    "timestamps": {
      "description": "Two timestamps, the start and the end",
      "intent": "Types the input of between",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "start": "urn:urn-smith:core:definition:timestamp",
        "end": "urn:urn-smith:core:definition:timestamp",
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
    "slice-state": {
      "description": "How far slice has read, and the part it has kept so far",
      "intent": "Carries the state of slice from one code point to the next",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "position": "decimal",
        "built": "string",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "position",
              "built",
            ],
          },
        },
      ],
    },
    "fail-input": {
      "description": "Why the evaluation fails",
      "intent": "Types the input of fail",
      "type": "object",
      "type-parameters": "none",
      "properties": {
        "because": "string",
      },
      "rules": [
        {
          "urn:urn-smith:core:rule:required-properties": {
            "properties": [
              "because",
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
      "failure-message": "Must have at least {count} characters",
      "fix": "Write at least {count} characters",
      "severity": "error",
    },
    "at-most-characters": {
      "description": "The text has the count of code points or fewer",
      "intent": "States the longest text allowed",
      "applies-to": [
        "string",
      ],
      "check": "urn:urn-smith:core:operation:at-most-characters-check",
      "failure-message": "Must have at most {count} characters",
      "fix": "Shorten the text to {count} characters or fewer",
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
      "failure-message": "Must have at least {count} items",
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
      "failure-message": "Must have at most {count} items",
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
      "failure-message": "Must have at least {count} entries",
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
      "failure-message": "Must have at most {count} entries",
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
    "if": {
      "description": "Gives then when the condition holds, and else when it does not, evaluating only the branch it gives",
      "intent": "Is the one primitive of logic, so a guard on the left always protects the right",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:if-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "t",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
    },
    "equals": {
      "description": "True when the two values have the same structure. Decimals compare by value, strings by code point, lists in order, and objects and maps by their entries",
      "intent": "Gives each kind one equality",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:pair": {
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
      "body": "none",
    },
    "less-than": {
      "description": "True when left comes before right. Decimals order by value, and strings by code point, one code point at a time",
      "intent": "Is the one primitive of order",
      "type-parameters": {
        "t": [
          "decimal",
          "string",
        ],
      },
      "input": {
        "urn:urn-smith:core:definition:pair": {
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
      "body": "none",
    },
    "add": {
      "description": "The exact sum of two decimals",
      "intent": "Adds without rounding",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:pair": {
          "t": "decimal",
        },
      },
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
      "body": "none",
    },
    "negate": {
      "description": "The decimal with its sign changed",
      "intent": "Gives subtraction through add",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:one-value": {
          "t": "decimal",
        },
      },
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
      "body": "none",
    },
    "multiply": {
      "description": "The exact product of two decimals",
      "intent": "Multiplies without rounding",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:pair": {
          "t": "decimal",
        },
      },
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
      "body": "none",
    },
    "divide": {
      "description": "The dividend divided by the divisor, rounded to scale digits by mode. A divisor of 0 fails",
      "intent": "Is the only division, so every division says how it rounds",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:divide-input",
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
      "body": "none",
    },
    "power": {
      "description": "The base multiplied by itself exponent times, exactly, and 1 when the exponent is 0",
      "intent": "Gives whole powers, such as compound interest, without rounding",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:power-input",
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
      "body": "none",
    },
    "square-root": {
      "description": "The square root of the value, rounded to scale digits by mode. A negative value fails",
      "intent": "Gives distances and deviations with stated rounding",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:round-input",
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
      "body": "none",
    },
    "scale-of": {
      "description": "The number of digits after the point in the shortest exact form of the decimal",
      "intent": "Lets a rule check whole numbers and cents",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:one-value": {
          "t": "decimal",
        },
      },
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
      "body": "none",
    },
    "concatenate": {
      "description": "The left text followed by the right text",
      "intent": "Joins two strings",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:pair": {
          "t": "string",
        },
      },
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
      "body": "none",
    },
    "code-points": {
      "description": "The code points of the text in order, each as a string of one code point",
      "intent": "Turns a string into a list, so that every string operation can be a body over lists",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:text-input",
      "outputs": [
        {
          "result": {
            "value": {
              "urn:urn-smith:core:definition:list-of": {
                "t": "string",
              },
            },
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
    },
    "code-point": {
      "description": "The code point of a text of one code point, as a decimal. Any other text fails",
      "intent": "Lets a rule compute check digits and character classes",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:text-input",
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
      "body": "none",
    },
    "matches": {
      "description": "True when the whole text matches the regular expression, one code point at a time",
      "intent": "Checks the form of a text the same way in every target",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:matches-input",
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
      "body": "none",
    },
    "has-format": {
      "description": "True when the text has the format, by the grammar of its standard (RFC 3339, RFC 9562, RFC 5321 or RFC 3986)",
      "intent": "Checks standard formats with one grammar in every target",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:has-format-input",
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
      "body": "none",
    },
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
      "body": "none",
    },
    "to-decimal": {
      "description": "The decimal that the text writes, with an optional minus, digits and an optional fraction. Any other text fails",
      "intent": "Reads numbers held in text, such as the digits of a code",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:text-input",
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
      "body": "none",
    },
    "to-string": {
      "description": "The shortest exact text of the decimal, with no exponent",
      "intent": "Writes a number into a text, such as a reference",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:one-value": {
          "t": "decimal",
        },
      },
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
      "body": "none",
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
      "body": "none",
    },
    "at": {
      "description": "The item at the index, from 0. An index that is not a whole number inside the list fails",
      "intent": "Reads one item of a list",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:at-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "t",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
    },
    "append": {
      "description": "The list with the item added at its end",
      "intent": "Builds lists in reduce",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:append-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": {
              "urn:urn-smith:core:definition:list-of": {
                "t": "t",
              },
            },
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
    },
    "reduce": {
      "description": "Starts from start, then gives each item in order to step with the total so far. It runs over every item and never stops early",
      "intent": "Is the one primitive that walks a list, so every quantifier ends and errors on any item count",
      "type-parameters": {
        "t": "any",
        "a": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:reduce-input": {
          "t": "t",
          "a": "a",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "a",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
    },
    "descendants": {
      "description": "The root and every value reached from it through the named child properties, in pre-order. A child property may be optional and may hold one value, a list, or a map of values when maps names it",
      "intent": "Walks a recursive value of any depth, and always ends because each child is part of its parent",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:descendants-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": {
              "urn:urn-smith:core:definition:list-of": {
                "t": "t",
              },
            },
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
    },
    "reaches": {
      "description": "Every pair of keys that a chain of one or more links joins, sorted by from and then by to",
      "intent": "States rules on hierarchies and cycles, such as no role inherits from itself",
      "type-parameters": {
        "t": "any",
        "k": [
          "decimal",
          "string",
        ],
      },
      "input": {
        "urn:urn-smith:core:definition:reaches-input": {
          "t": "t",
          "k": "k",
        },
      },
      "outputs": [
        {
          "result": {
            "value": {
              "urn:urn-smith:core:definition:list-of": {
                "t": {
                  "urn:urn-smith:core:definition:link": {
                    "k": "k",
                  },
                },
              },
            },
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
    },
    "entries": {
      "description": "The entries of the map as a list, sorted by key by code point",
      "intent": "Is the one primitive that reads a map",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:map-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": {
              "urn:urn-smith:core:definition:list-of": {
                "t": {
                  "urn:urn-smith:core:definition:entry": {
                    "t": "t",
                  },
                },
              },
            },
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
    },
    "has": {
      "description": "True when the optional property at the path is present. Its value must be a path that ends at an optional property",
      "intent": "Guards each read of an optional property",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:one-value": {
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
      "body": "none",
    },
    "variant": {
      "description": "The name of the variant that a union value has",
      "intent": "Guards each read of a property of one variant",
      "type-parameters": {
        "t": [
          "union",
        ],
      },
      "input": {
        "urn:urn-smith:core:definition:one-value": {
          "t": "t",
        },
      },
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
      "body": "none",
    },
    "make": {
      "description": "A value of an object definition built from computed properties, written as definition and properties. Every required property is given, and a value that breaks a rule of the definition fails",
      "intent": "Builds records, such as a timestamp or the total of a reduce",
      "type-parameters": {
        "t": [
          "object",
        ],
      },
      "input": {
        "urn:urn-smith:core:definition:one-value": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "t",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
    },
    "apply": {
      "description": "Calls a function that the operation received, written as function and with, where with names each value that the function takes",
      "intent": "Lets core bodies run the test or step that they are given",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:one-value": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "t",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
    },
    "fail": {
      "description": "Fails the evaluation with the reason, so the rule breaks. It has the type that its place needs",
      "intent": "Lets a body refuse an input that has no answer, such as a position outside a text",
      "type-parameters": {
        "t": "any",
      },
      "input": "urn:urn-smith:core:definition:fail-input",
      "outputs": [
        {
          "result": {
            "value": "t",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": "none",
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
      "body": "none",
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
      "body": "none",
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
      "body": "none",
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
      "body": "none",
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
      "body": "none",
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
      "body": "none",
    },
    "not": {
      "description": "True when the value is false",
      "intent": "Gives negation through if",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:one-value": {
          "t": "boolean",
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
      "body": {
        "urn:urn-smith:core:operation:if": {
          "condition": {
            "path": "input.value",
          },
          "then": {
            "boolean": false,
          },
          "else": {
            "boolean": true,
          },
        },
      },
    },
    "and": {
      "description": "True when both values are true. When left is false, right is not evaluated",
      "intent": "Lets a guard on the left protect the right",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:pair": {
          "t": "boolean",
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
      "body": {
        "urn:urn-smith:core:operation:if": {
          "condition": {
            "path": "input.left",
          },
          "then": {
            "path": "input.right",
          },
          "else": {
            "boolean": false,
          },
        },
      },
    },
    "or": {
      "description": "True when either value is true. When left is true, right is not evaluated",
      "intent": "Lets a guard on the left protect the right",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:pair": {
          "t": "boolean",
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
      "body": {
        "urn:urn-smith:core:operation:if": {
          "condition": {
            "path": "input.left",
          },
          "then": {
            "boolean": true,
          },
          "else": {
            "path": "input.right",
          },
        },
      },
    },
    "not-equals": {
      "description": "True when the two values differ",
      "intent": "Writes inequality through equals",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:pair": {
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
      "body": {
        "urn:urn-smith:core:operation:not": {
          "value": {
            "urn:urn-smith:core:operation:equals": {
              "left": {
                "path": "input.left",
              },
              "right": {
                "path": "input.right",
              },
            },
          },
        },
      },
    },
    "greater-than": {
      "description": "True when left comes after right",
      "intent": "Writes the mirror of less-than through it",
      "type-parameters": {
        "t": [
          "decimal",
          "string",
        ],
      },
      "input": {
        "urn:urn-smith:core:definition:pair": {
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
      "body": {
        "urn:urn-smith:core:operation:less-than": {
          "left": {
            "path": "input.right",
          },
          "right": {
            "path": "input.left",
          },
        },
      },
    },
    "at-most": {
      "description": "True when left is right or comes before it",
      "intent": "Writes a bound that includes its edge through less-than",
      "type-parameters": {
        "t": [
          "decimal",
          "string",
        ],
      },
      "input": {
        "urn:urn-smith:core:definition:pair": {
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
      "body": {
        "urn:urn-smith:core:operation:not": {
          "value": {
            "urn:urn-smith:core:operation:less-than": {
              "left": {
                "path": "input.right",
              },
              "right": {
                "path": "input.left",
              },
            },
          },
        },
      },
    },
    "at-least": {
      "description": "True when left is right or comes after it",
      "intent": "Writes a bound that includes its edge through less-than",
      "type-parameters": {
        "t": [
          "decimal",
          "string",
        ],
      },
      "input": {
        "urn:urn-smith:core:definition:pair": {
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
      "body": {
        "urn:urn-smith:core:operation:not": {
          "value": {
            "urn:urn-smith:core:operation:less-than": {
              "left": {
                "path": "input.left",
              },
              "right": {
                "path": "input.right",
              },
            },
          },
        },
      },
    },
    "subtract": {
      "description": "The exact difference of two decimals",
      "intent": "Writes subtraction through add and negate",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:pair": {
          "t": "decimal",
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:add": {
          "left": {
            "path": "input.left",
          },
          "right": {
            "urn:urn-smith:core:operation:negate": {
              "value": {
                "path": "input.right",
              },
            },
          },
        },
      },
    },
    "round": {
      "description": "The value rounded to scale digits by mode",
      "intent": "Writes rounding through divide",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:round-input",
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
      "body": {
        "urn:urn-smith:core:operation:divide": {
          "dividend": {
            "path": "input.value",
          },
          "divisor": {
            "decimal": Decimal.of("1"),
          },
          "scale": {
            "path": "input.scale",
          },
          "mode": {
            "path": "input.mode",
          },
        },
      },
    },
    "remainder": {
      "description": "What is left of left after the whole number of times right fits in it, with the sign of left. A right of 0 fails",
      "intent": "Writes the remainder through divide, as JavaScript, Go and Rust compute it",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:pair": {
          "t": "decimal",
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:subtract": {
          "left": {
            "path": "input.left",
          },
          "right": {
            "urn:urn-smith:core:operation:multiply": {
              "left": {
                "path": "input.right",
              },
              "right": {
                "urn:urn-smith:core:operation:divide": {
                  "dividend": {
                    "path": "input.left",
                  },
                  "divisor": {
                    "path": "input.right",
                  },
                  "scale": {
                    "decimal": Decimal.of("0"),
                  },
                  "mode": {
                    "string": "down",
                  },
                },
              },
            },
          },
        },
      },
    },
    "absolute": {
      "description": "The decimal without its sign",
      "intent": "Writes the size of a difference",
      "type-parameters": "none",
      "input": {
        "urn:urn-smith:core:definition:one-value": {
          "t": "decimal",
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:if": {
          "condition": {
            "urn:urn-smith:core:operation:less-than": {
              "left": {
                "path": "input.value",
              },
              "right": {
                "decimal": Decimal.of("0"),
              },
            },
          },
          "then": {
            "urn:urn-smith:core:operation:negate": {
              "value": {
                "path": "input.value",
              },
            },
          },
          "else": {
            "path": "input.value",
          },
        },
      },
    },
    "size": {
      "description": "The number of items in the list",
      "intent": "Counts a list through reduce",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:list-input": {
          "t": "t",
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:reduce": {
          "list": {
            "path": "input.list",
          },
          "start": {
            "decimal": Decimal.of("0"),
          },
          "step": {
            "each": {
              "total": "counted",
              "item": "ignored",
            },
            "gives": {
              "urn:urn-smith:core:operation:add": {
                "left": {
                  "path": "counted",
                },
                "right": {
                  "decimal": Decimal.of("1"),
                },
              },
            },
          },
        },
      },
    },
    "all": {
      "description": "True when holds is true for every item, and true for an empty list. It tests every item, so an error on any item fails",
      "intent": "States a rule about every item of a list",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:test-input": {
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
      "body": {
        "urn:urn-smith:core:operation:reduce": {
          "list": {
            "path": "input.list",
          },
          "start": {
            "boolean": true,
          },
          "step": {
            "each": {
              "total": "so-far",
              "item": "candidate",
            },
            "gives": {
              "let": {
                "name": "holds",
                "value": {
                  "urn:urn-smith:core:operation:apply": {
                    "function": {
                      "path": "input.holds",
                    },
                    "with": {
                      "item": {
                        "path": "candidate",
                      },
                    },
                  },
                },
                "in": {
                  "urn:urn-smith:core:operation:and": {
                    "left": {
                      "path": "so-far",
                    },
                    "right": {
                      "path": "holds",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "exists": {
      "description": "True when holds is true for at least one item, and false for an empty list",
      "intent": "Writes the mirror of all through it",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:test-input": {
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
      "body": {
        "urn:urn-smith:core:operation:not": {
          "value": {
            "urn:urn-smith:core:operation:all": {
              "list": {
                "path": "input.list",
              },
              "holds": {
                "each": {
                  "item": "candidate",
                },
                "gives": {
                  "urn:urn-smith:core:operation:not": {
                    "value": {
                      "urn:urn-smith:core:operation:apply": {
                        "function": {
                          "path": "input.holds",
                        },
                        "with": {
                          "item": {
                            "path": "candidate",
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "count": {
      "description": "The number of items for which holds is true",
      "intent": "Counts the items that pass a test",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:test-input": {
          "t": "t",
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:reduce": {
          "list": {
            "path": "input.list",
          },
          "start": {
            "decimal": Decimal.of("0"),
          },
          "step": {
            "each": {
              "total": "counted",
              "item": "candidate",
            },
            "gives": {
              "urn:urn-smith:core:operation:if": {
                "condition": {
                  "urn:urn-smith:core:operation:apply": {
                    "function": {
                      "path": "input.holds",
                    },
                    "with": {
                      "item": {
                        "path": "candidate",
                      },
                    },
                  },
                },
                "then": {
                  "urn:urn-smith:core:operation:add": {
                    "left": {
                      "path": "counted",
                    },
                    "right": {
                      "decimal": Decimal.of("1"),
                    },
                  },
                },
                "else": {
                  "path": "counted",
                },
              },
            },
          },
        },
      },
    },
    "sum": {
      "description": "The exact total of the number that each item adds, and 0 for an empty list",
      "intent": "Totals a list, such as the amounts of its lines",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:sum-input": {
          "t": "t",
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:reduce": {
          "list": {
            "path": "input.list",
          },
          "start": {
            "decimal": Decimal.of("0"),
          },
          "step": {
            "each": {
              "total": "running",
              "item": "candidate",
            },
            "gives": {
              "urn:urn-smith:core:operation:add": {
                "left": {
                  "path": "running",
                },
                "right": {
                  "urn:urn-smith:core:operation:apply": {
                    "function": {
                      "path": "input.of",
                    },
                    "with": {
                      "item": {
                        "path": "candidate",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "filter": {
      "description": "The items for which holds is true, in order",
      "intent": "Keeps the items that pass a test",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:test-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": {
              "urn:urn-smith:core:definition:list-of": {
                "t": "t",
              },
            },
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": {
        "urn:urn-smith:core:operation:reduce": {
          "list": {
            "path": "input.list",
          },
          "start": {
            "value": {
              "definition": {
                "urn:urn-smith:core:definition:list-of": {
                  "t": "t",
                },
              },
              "is": "none",
            },
          },
          "step": {
            "each": {
              "total": "kept",
              "item": "candidate",
            },
            "gives": {
              "urn:urn-smith:core:operation:if": {
                "condition": {
                  "urn:urn-smith:core:operation:apply": {
                    "function": {
                      "path": "input.holds",
                    },
                    "with": {
                      "item": {
                        "path": "candidate",
                      },
                    },
                  },
                },
                "then": {
                  "urn:urn-smith:core:operation:append": {
                    "list": {
                      "path": "kept",
                    },
                    "item": {
                      "path": "candidate",
                    },
                  },
                },
                "else": {
                  "path": "kept",
                },
              },
            },
          },
        },
      },
    },
    "transform": {
      "description": "The value that each item becomes, in order",
      "intent": "Turns a list into the list of one property or computed value of each item",
      "type-parameters": {
        "t": "any",
        "u": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:transform-input": {
          "t": "t",
          "u": "u",
        },
      },
      "outputs": [
        {
          "result": {
            "value": {
              "urn:urn-smith:core:definition:list-of": {
                "t": "u",
              },
            },
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": {
        "urn:urn-smith:core:operation:reduce": {
          "list": {
            "path": "input.list",
          },
          "start": {
            "value": {
              "definition": {
                "urn:urn-smith:core:definition:list-of": {
                  "t": "u",
                },
              },
              "is": "none",
            },
          },
          "step": {
            "each": {
              "total": "done",
              "item": "candidate",
            },
            "gives": {
              "urn:urn-smith:core:operation:append": {
                "list": {
                  "path": "done",
                },
                "item": {
                  "urn:urn-smith:core:operation:apply": {
                    "function": {
                      "path": "input.gives",
                    },
                    "with": {
                      "item": {
                        "path": "candidate",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "contains-item": {
      "description": "True when the list has an item equal to the value",
      "intent": "Checks membership, such as a value among the choices of enum",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:item-input": {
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
      "body": {
        "urn:urn-smith:core:operation:exists": {
          "list": {
            "path": "input.list",
          },
          "holds": {
            "each": {
              "item": "candidate",
            },
            "gives": {
              "urn:urn-smith:core:operation:equals": {
                "left": {
                  "path": "candidate",
                },
                "right": {
                  "path": "input.item",
                },
              },
            },
          },
        },
      },
    },
    "length": {
      "description": "The number of code points of the text",
      "intent": "Measures a text the same way in every target",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:text-input",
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
      "body": {
        "urn:urn-smith:core:operation:size": {
          "list": {
            "urn:urn-smith:core:operation:code-points": {
              "text": {
                "path": "input.text",
              },
            },
          },
        },
      },
    },
    "slice": {
      "description": "The code points of the text from position from up to position to, not included. A range outside the text fails",
      "intent": "Reads a part of a text by position",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:slice-input",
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
      "body": {
        "urn:urn-smith:core:operation:if": {
          "condition": {
            "urn:urn-smith:core:operation:and": {
              "left": {
                "urn:urn-smith:core:operation:at-most": {
                  "left": {
                    "decimal": Decimal.of("0"),
                  },
                  "right": {
                    "path": "input.from",
                  },
                },
              },
              "right": {
                "urn:urn-smith:core:operation:and": {
                  "left": {
                    "urn:urn-smith:core:operation:at-most": {
                      "left": {
                        "path": "input.from",
                      },
                      "right": {
                        "path": "input.to",
                      },
                    },
                  },
                  "right": {
                    "urn:urn-smith:core:operation:at-most": {
                      "left": {
                        "path": "input.to",
                      },
                      "right": {
                        "urn:urn-smith:core:operation:length": {
                          "text": {
                            "path": "input.text",
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          "then": {
            "let": {
              "name": "done",
              "value": {
                "urn:urn-smith:core:operation:reduce": {
                  "list": {
                    "urn:urn-smith:core:operation:code-points": {
                      "text": {
                        "path": "input.text",
                      },
                    },
                  },
                  "start": {
                    "urn:urn-smith:core:operation:make": {
                      "definition": "urn:urn-smith:core:definition:slice-state",
                      "properties": {
                        "position": {
                          "decimal": Decimal.of("0"),
                        },
                        "built": {
                          "string": "",
                        },
                      },
                    },
                  },
                  "step": {
                    "each": {
                      "total": "state",
                      "item": "character",
                    },
                    "gives": {
                      "urn:urn-smith:core:operation:make": {
                        "definition": "urn:urn-smith:core:definition:slice-state",
                        "properties": {
                          "position": {
                            "urn:urn-smith:core:operation:add": {
                              "left": {
                                "path": "state.position",
                              },
                              "right": {
                                "decimal": Decimal.of("1"),
                              },
                            },
                          },
                          "built": {
                            "urn:urn-smith:core:operation:if": {
                              "condition": {
                                "urn:urn-smith:core:operation:and": {
                                  "left": {
                                    "urn:urn-smith:core:operation:at-most": {
                                      "left": {
                                        "path": "input.from",
                                      },
                                      "right": {
                                        "path": "state.position",
                                      },
                                    },
                                  },
                                  "right": {
                                    "urn:urn-smith:core:operation:less-than": {
                                      "left": {
                                        "path": "state.position",
                                      },
                                      "right": {
                                        "path": "input.to",
                                      },
                                    },
                                  },
                                },
                              },
                              "then": {
                                "urn:urn-smith:core:operation:concatenate": {
                                  "left": {
                                    "path": "state.built",
                                  },
                                  "right": {
                                    "path": "character",
                                  },
                                },
                              },
                              "else": {
                                "path": "state.built",
                              },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
              "in": {
                "path": "done.built",
              },
            },
          },
          "else": {
            "urn:urn-smith:core:operation:fail": {
              "because": {
                "string": "the range is outside the text",
              },
            },
          },
        },
      },
    },
    "indices": {
      "description": "The positions of the list, 0 to one less than its size, in order",
      "intent": "Lets a rule refer to the position of each item",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:list-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": {
              "urn:urn-smith:core:definition:list-of": {
                "t": "decimal",
              },
            },
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": {
        "urn:urn-smith:core:operation:reduce": {
          "list": {
            "path": "input.list",
          },
          "start": {
            "value": {
              "definition": {
                "urn:urn-smith:core:definition:list-of": {
                  "t": "decimal",
                },
              },
              "is": "none",
            },
          },
          "step": {
            "each": {
              "total": "positions",
              "item": "ignored",
            },
            "gives": {
              "urn:urn-smith:core:operation:append": {
                "list": {
                  "path": "positions",
                },
                "item": {
                  "urn:urn-smith:core:operation:size": {
                    "list": {
                      "path": "positions",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "starts-with": {
      "description": "True when the text begins with the part",
      "intent": "Checks a prefix",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:part-input",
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
      "body": {
        "urn:urn-smith:core:operation:and": {
          "left": {
            "urn:urn-smith:core:operation:at-most": {
              "left": {
                "urn:urn-smith:core:operation:length": {
                  "text": {
                    "path": "input.part",
                  },
                },
              },
              "right": {
                "urn:urn-smith:core:operation:length": {
                  "text": {
                    "path": "input.text",
                  },
                },
              },
            },
          },
          "right": {
            "urn:urn-smith:core:operation:equals": {
              "left": {
                "urn:urn-smith:core:operation:slice": {
                  "text": {
                    "path": "input.text",
                  },
                  "from": {
                    "decimal": Decimal.of("0"),
                  },
                  "to": {
                    "urn:urn-smith:core:operation:length": {
                      "text": {
                        "path": "input.part",
                      },
                    },
                  },
                },
              },
              "right": {
                "path": "input.part",
              },
            },
          },
        },
      },
    },
    "ends-with": {
      "description": "True when the text ends with the part",
      "intent": "Checks a suffix",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:part-input",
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
      "body": {
        "urn:urn-smith:core:operation:and": {
          "left": {
            "urn:urn-smith:core:operation:at-most": {
              "left": {
                "urn:urn-smith:core:operation:length": {
                  "text": {
                    "path": "input.part",
                  },
                },
              },
              "right": {
                "urn:urn-smith:core:operation:length": {
                  "text": {
                    "path": "input.text",
                  },
                },
              },
            },
          },
          "right": {
            "urn:urn-smith:core:operation:equals": {
              "left": {
                "urn:urn-smith:core:operation:slice": {
                  "text": {
                    "path": "input.text",
                  },
                  "from": {
                    "urn:urn-smith:core:operation:subtract": {
                      "left": {
                        "urn:urn-smith:core:operation:length": {
                          "text": {
                            "path": "input.text",
                          },
                        },
                      },
                      "right": {
                        "urn:urn-smith:core:operation:length": {
                          "text": {
                            "path": "input.part",
                          },
                        },
                      },
                    },
                  },
                  "to": {
                    "urn:urn-smith:core:operation:length": {
                      "text": {
                        "path": "input.text",
                      },
                    },
                  },
                },
              },
              "right": {
                "path": "input.part",
              },
            },
          },
        },
      },
    },
    "contains-text": {
      "description": "True when the part occurs in the text, and true for an empty part",
      "intent": "Checks that a text holds another",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:part-input",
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
      "body": {
        "urn:urn-smith:core:operation:or": {
          "left": {
            "urn:urn-smith:core:operation:equals": {
              "left": {
                "path": "input.part",
              },
              "right": {
                "string": "",
              },
            },
          },
          "right": {
            "urn:urn-smith:core:operation:exists": {
              "list": {
                "urn:urn-smith:core:operation:indices": {
                  "list": {
                    "urn:urn-smith:core:operation:code-points": {
                      "text": {
                        "path": "input.text",
                      },
                    },
                  },
                },
              },
              "holds": {
                "each": {
                  "item": "start",
                },
                "gives": {
                  "urn:urn-smith:core:operation:and": {
                    "left": {
                      "urn:urn-smith:core:operation:at-most": {
                        "left": {
                          "urn:urn-smith:core:operation:add": {
                            "left": {
                              "path": "start",
                            },
                            "right": {
                              "urn:urn-smith:core:operation:length": {
                                "text": {
                                  "path": "input.part",
                                },
                              },
                            },
                          },
                        },
                        "right": {
                          "urn:urn-smith:core:operation:length": {
                            "text": {
                              "path": "input.text",
                            },
                          },
                        },
                      },
                    },
                    "right": {
                      "urn:urn-smith:core:operation:equals": {
                        "left": {
                          "urn:urn-smith:core:operation:slice": {
                            "text": {
                              "path": "input.text",
                            },
                            "from": {
                              "path": "start",
                            },
                            "to": {
                              "urn:urn-smith:core:operation:add": {
                                "left": {
                                  "path": "start",
                                },
                                "right": {
                                  "urn:urn-smith:core:operation:length": {
                                    "text": {
                                      "path": "input.part",
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                        "right": {
                          "path": "input.part",
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "has-key": {
      "description": "True when the map has the key",
      "intent": "Checks a key through entries",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:key-input": {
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
      "body": {
        "urn:urn-smith:core:operation:exists": {
          "list": {
            "urn:urn-smith:core:operation:entries": {
              "map": {
                "path": "input.map",
              },
            },
          },
          "holds": {
            "each": {
              "item": "pair",
            },
            "gives": {
              "urn:urn-smith:core:operation:equals": {
                "left": {
                  "path": "pair.key",
                },
                "right": {
                  "path": "input.key",
                },
              },
            },
          },
        },
      },
    },
    "get": {
      "description": "The value of the key in the map. A missing key fails",
      "intent": "Reads one value of a map",
      "type-parameters": {
        "t": "any",
      },
      "input": {
        "urn:urn-smith:core:definition:key-input": {
          "t": "t",
        },
      },
      "outputs": [
        {
          "result": {
            "value": "t",
            "rules": "none",
            "when": "always",
          },
        },
      ],
      "rules": "none",
      "body": {
        "let": {
          "name": "found",
          "value": {
            "urn:urn-smith:core:operation:at": {
              "list": {
                "urn:urn-smith:core:operation:filter": {
                  "list": {
                    "urn:urn-smith:core:operation:entries": {
                      "map": {
                        "path": "input.map",
                      },
                    },
                  },
                  "holds": {
                    "each": {
                      "item": "pair",
                    },
                    "gives": {
                      "urn:urn-smith:core:operation:equals": {
                        "left": {
                          "path": "pair.key",
                        },
                        "right": {
                          "path": "input.key",
                        },
                      },
                    },
                  },
                },
              },
              "index": {
                "decimal": Decimal.of("0"),
              },
            },
          },
          "in": {
            "path": "found.value",
          },
        },
      },
    },
    "later": {
      "description": "The timestamp the duration after the given one",
      "intent": "Adds a length of time to an instant exactly",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:shift-input",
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
      "body": {
        "urn:urn-smith:core:operation:make": {
          "definition": "urn:urn-smith:core:definition:timestamp",
          "properties": {
            "seconds": {
              "urn:urn-smith:core:operation:add": {
                "left": {
                  "path": "input.at.seconds",
                },
                "right": {
                  "path": "input.by.seconds",
                },
              },
            },
          },
        },
      },
    },
    "between": {
      "description": "The duration from start to end, negative when end is first",
      "intent": "Measures the time between two instants exactly",
      "type-parameters": "none",
      "input": "urn:urn-smith:core:definition:timestamps",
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
      "body": {
        "urn:urn-smith:core:operation:make": {
          "definition": "urn:urn-smith:core:definition:duration",
          "properties": {
            "seconds": {
              "urn:urn-smith:core:operation:subtract": {
                "left": {
                  "path": "input.end.seconds",
                },
                "right": {
                  "path": "input.start.seconds",
                },
              },
            },
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:contains-item": {
          "list": {
            "path": "input.choices",
          },
          "item": {
            "path": "input.value",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:at-least": {
          "left": {
            "path": "input.value",
          },
          "right": {
            "path": "input.bound",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:greater-than": {
          "left": {
            "path": "input.value",
          },
          "right": {
            "path": "input.bound",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:at-most": {
          "left": {
            "path": "input.value",
          },
          "right": {
            "path": "input.bound",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:less-than": {
          "left": {
            "path": "input.value",
          },
          "right": {
            "path": "input.bound",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:at-most": {
          "left": {
            "urn:urn-smith:core:operation:scale-of": {
              "value": {
                "path": "input.value",
              },
            },
          },
          "right": {
            "path": "input.digits",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:equals": {
          "left": {
            "urn:urn-smith:core:operation:remainder": {
              "left": {
                "path": "input.value",
              },
              "right": {
                "path": "input.factor",
              },
            },
          },
          "right": {
            "decimal": Decimal.of("0"),
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:at-least": {
          "left": {
            "urn:urn-smith:core:operation:length": {
              "text": {
                "path": "input.value",
              },
            },
          },
          "right": {
            "path": "input.count",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:at-most": {
          "left": {
            "urn:urn-smith:core:operation:length": {
              "text": {
                "path": "input.value",
              },
            },
          },
          "right": {
            "path": "input.count",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:matches": {
          "text": {
            "path": "input.value",
          },
          "regex": {
            "path": "input.pattern",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:has-format": {
          "text": {
            "path": "input.value",
          },
          "format": {
            "path": "input.format",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:at-least": {
          "left": {
            "urn:urn-smith:core:operation:size": {
              "list": {
                "path": "input.value",
              },
            },
          },
          "right": {
            "path": "input.count",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:at-most": {
          "left": {
            "urn:urn-smith:core:operation:size": {
              "list": {
                "path": "input.value",
              },
            },
          },
          "right": {
            "path": "input.count",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:all": {
          "list": {
            "path": "input.value",
          },
          "holds": {
            "each": {
              "item": "candidate",
            },
            "gives": {
              "urn:urn-smith:core:operation:equals": {
                "left": {
                  "urn:urn-smith:core:operation:count": {
                    "list": {
                      "path": "input.value",
                    },
                    "holds": {
                      "each": {
                        "item": "other",
                      },
                      "gives": {
                        "urn:urn-smith:core:operation:equals": {
                          "left": {
                            "path": "other",
                          },
                          "right": {
                            "path": "candidate",
                          },
                        },
                      },
                    },
                  },
                },
                "right": {
                  "decimal": Decimal.of("1"),
                },
              },
            },
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:at-least": {
          "left": {
            "urn:urn-smith:core:operation:size": {
              "list": {
                "urn:urn-smith:core:operation:entries": {
                  "map": {
                    "path": "input.value",
                  },
                },
              },
            },
          },
          "right": {
            "path": "input.count",
          },
        },
      },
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
      "body": {
        "urn:urn-smith:core:operation:at-most": {
          "left": {
            "urn:urn-smith:core:operation:size": {
              "list": {
                "urn:urn-smith:core:operation:entries": {
                  "map": {
                    "path": "input.value",
                  },
                },
              },
            },
          },
          "right": {
            "path": "input.count",
          },
        },
      },
    },
    "required-properties-check": {
      "description": "True when the object has each of the properties. It is built in, because a body cannot name a property that the input gives",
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
      "body": "none",
    },
  },
};
