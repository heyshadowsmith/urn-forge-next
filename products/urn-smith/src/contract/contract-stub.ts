import { CORE_CONTRACT } from "../contracts/core-contract.generated.ts";
import { valueOf } from "../contracts/runtime.ts";

const CORE_VERSION = String(valueOf(valueOf(CORE_CONTRACT, "contract"), "version"));

const plain = (name: string): string => (/^(?!(?:true|false|null)$)[a-z][a-z0-9-]*$/u.test(name) ? name : JSON.stringify(name));

export const contractStubText = (namespace: string, domain: string, text?: string): string =>
  `# A contract says what a domain holds and what it promises, in words and in rules. It holds no code.
#
# This stub is a small example: an order that gets paid. Replace each part of it with a part of your domain, and remove what you do not need.
# Each description and intent is empty, and check contract fails until you write it. The description says what the part is or does, with each number and each case. The intent says why it exists.
# The comments are only for you. Remove them when you are done.
#
# Name each part by its full URN, also inside its own contract, such as urn:${namespace}:${domain}:definition:order.
contract:
  namespace: ${plain(namespace)}
  domain: ${plain(domain)}
  version: 1.0.0
  description:
  intent:
uses:
  urn:urn-smith:core: ${CORE_VERSION}
# A type is string, decimal, boolean, object (has properties), array (has items), map (has keys and values), union (has variants), or the URN of a definition.
# These rules come with URN Smith, as urn:urn-smith:core:rule:<name>. The words in brackets are the arguments that a rule needs:
#   decimal: one-of-choices (choices), at-least-bound (bound), more-than-bound (bound), at-most-bound (bound), less-than-bound (bound), at-most-fraction-digits (digits), multiple-of-factor (factor)
#   string:  one-of-choices (choices), matches-pattern (pattern), standard-format (format), at-least-characters (count), at-most-characters (count)
#   array:   at-least-items (count), at-most-items (count), distinct-items
#   map:     at-least-entries (count), at-most-entries (count)
#   object:  required-properties (properties)
# A pattern matches the whole text, so write it with no ^ and no $, such as [A-Z]{3}[0-9]{4}.
definitions:
  money:
    description:
    intent:
    type: decimal
    type-parameters: none
    rules:
      - urn:urn-smith:core:rule:at-least-bound:
          bound: 0
      - urn:urn-smith:core:rule:at-most-fraction-digits:
          digits: 2
  order-status:
    description:
    intent:
    type: string
    type-parameters: none
    rules:
      - urn:urn-smith:core:rule:one-of-choices:
          choices:
            - open
            - paid
  # A property is optional until required-properties names it, as receipt is here.
  order:
    description:
    intent:
    type: object
    type-parameters: none
    properties:
      status: urn:${namespace}:${domain}:definition:order-status
      total: urn:${namespace}:${domain}:definition:money
      receipt: string
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - status
            - total
      - urn:${namespace}:${domain}:rule:paid-has-receipt: none
  order-list:
    description:
    intent:
    type: array
    type-parameters: none
    items: urn:${namespace}:${domain}:definition:order
    rules: none
  # The check of a rule on a definition gets an object with value.
  order-to-check:
    description:
    intent:
    type: object
    type-parameters: none
    properties:
      value: urn:${namespace}:${domain}:definition:order
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - value
  # The check of a rule on an output gets an object with input and output.
  # Each other property of such an object is an argument, which each use of the rule gives, as bound: 0 above.
  payment-to-check:
    description:
    intent:
    type: object
    type-parameters: none
    properties:
      input: urn:${namespace}:${domain}:definition:order
      output: urn:${namespace}:${domain}:definition:order
    rules:
      - urn:urn-smith:core:rule:required-properties:
          properties:
            - input
            - output
# Your own rules, for what the rules above cannot say. The check is an operation that gives true when the rule holds.
# applies-to lists types, such as object, or output for a rule on what an operation gives.
rules:
  paid-has-receipt:
    description:
    intent:
    applies-to:
      - object
    check: urn:${namespace}:${domain}:operation:paid-has-receipt-check
    failure-message: A paid order must have a receipt
    fix: Add the receipt to the order
    severity: error
  same-total:
    description:
    intent:
    applies-to:
      - output
    check: urn:${namespace}:${domain}:operation:same-total-check
    failure-message: A paid order must keep the total of the open order
    fix: Give the total of the order that was paid
    severity: error
operations:
  # An operation gives the first output whose when is true. The last output has otherwise, and an only output has always.
  pay-order:
    description:
    intent:
    type-parameters: none
    input: urn:${namespace}:${domain}:definition:order
    outputs:
      - refused:
          value: none
          rules: none
          when: urn:${namespace}:${domain}:operation:is-paid
      - done:
          value: urn:${namespace}:${domain}:definition:order
          rules:
            - urn:${namespace}:${domain}:rule:same-total: none
          when: otherwise
    rules: none
  is-paid:
    description:
    intent:
    type-parameters: none
    input: urn:${namespace}:${domain}:definition:order
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
  paid-has-receipt-check:
    description:
    intent:
    type-parameters: none
    input: urn:${namespace}:${domain}:definition:order-to-check
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
  same-total-check:
    description:
    intent:
    type-parameters: none
    input: urn:${namespace}:${domain}:definition:payment-to-check
    outputs:
      - result:
          value: boolean
          rules: none
          when: always
    rules: none
# Leave this section out when nothing in your domain has states. An operation moves a state when its input is the subject, or has one required property that is the subject, and when the value of an output is the subject itself.
lifecycles:
  order:
    description:
    intent:
    subject: urn:${namespace}:${domain}:definition:order
    state-property: status
    initial:
      - open
    final:
      - paid
    transitions:
      - urn:${namespace}:${domain}:operation:pay-order:
          from:
            - open
          to:
            - paid
`.replace(/^( *(?:description|intent):)$/gmu, text === undefined ? "$1" : `$1 ${text}`);
