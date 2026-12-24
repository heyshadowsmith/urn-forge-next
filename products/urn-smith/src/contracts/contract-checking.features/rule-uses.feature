Feature: rule-uses
  The rules that a part uses, and the bounds that they set.

  Scenario: A rule use of two rules is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-use" with:
      """
      urn:urn-smith:core:rule:at-least-bound:
        bound:
          kind: number
          value: 0
      urn:urn-smith:core:rule:at-most-bound:
        bound:
          kind: number
          value: 9
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:one-entry"

  Scenario: A rule use that does not name a rule by its URN is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-use" with:
      """
      none: {}
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: An argument name with a capital letter is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-use" with:
      """
      urn:urn-smith:core:rule:at-least-bound:
        Bound:
          kind: number
          value: 0
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A minimum and an exclusive minimum are refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound:
          bound:
            kind: number
            value: 0
      - urn:urn-smith:core:rule:more-than-bound:
          bound:
            kind: number
            value: 1
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:one-bound-per-side"

  Scenario: Two maximum lengths are refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-most-characters:
          count:
            kind: number
            value: 5
      - urn:urn-smith:core:rule:at-most-characters:
          count:
            kind: number
            value: 9
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:one-bound-per-side"

  Scenario: A minimum above the maximum by the smallest step is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound:
          bound:
            kind: number
            value: 10
      - urn:urn-smith:core:rule:at-most-bound:
          bound:
            kind: number
            value: 9.99999999999999999999
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: A minimum of entries above the maximum is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-entries:
          count:
            kind: number
            value: 4
      - urn:urn-smith:core:rule:at-most-entries:
          count:
            kind: number
            value: 3
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: A bound that is not a number is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound:
          bound:
            kind: text
            value: '1'
      - urn:urn-smith:core:rule:at-most-bound:
          bound:
            kind: number
            value: 9
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: A lower bound with no number is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound: {}
      - urn:urn-smith:core:rule:at-most-bound:
          bound:
            kind: number
            value: 9
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: An upper bound with no number is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound:
          bound:
            kind: number
            value: 1
      - urn:urn-smith:core:rule:at-most-bound: {}
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: Two exclusive bounds at the same number are refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:more-than-bound:
          bound:
            kind: number
            value: 5
      - urn:urn-smith:core:rule:less-than-bound:
          bound:
            kind: number
            value: 5
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: A minimum at an exclusive maximum is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound:
          bound:
            kind: number
            value: 5
      - urn:urn-smith:core:rule:less-than-bound:
          bound:
            kind: number
            value: 5
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: An exclusive minimum at a maximum is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:more-than-bound:
          bound:
            kind: number
            value: 5
      - urn:urn-smith:core:rule:at-most-bound:
          bound:
            kind: number
            value: 5
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: One bound on each side of each measure passes
    When I run "urn:urn-smith:contract-checking:operation:one-bound-per-side-check" with:
      """
      value:
        - urn:urn-smith:core:rule:at-least-bound:
            bound:
              kind: number
              value: 0
        - urn:urn-smith:core:rule:at-least-characters:
            count:
              kind: number
              value: 1
        - urn:urn-smith:core:rule:at-most-bound:
            bound:
              kind: number
              value: 9
        - urn:urn-smith:core:rule:at-most-items:
            count:
              kind: number
              value: 3
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A minimum at the maximum passes
    When I run "urn:urn-smith:contract-checking:operation:bounds-in-order-check" with:
      """
      value:
        - urn:urn-smith:core:rule:at-least-bound:
            bound:
              kind: number
              value: 5
        - urn:urn-smith:core:rule:at-most-bound:
            bound:
              kind: number
              value: 5
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An exclusive minimum below an exclusive maximum passes
    When I run "urn:urn-smith:contract-checking:operation:bounds-in-order-check" with:
      """
      value:
        - urn:urn-smith:core:rule:more-than-bound:
            bound:
              kind: number
              value: 4.9
        - urn:urn-smith:core:rule:less-than-bound:
            bound:
              kind: number
              value: 5
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Bounds of two measures do not meet
    When I run "urn:urn-smith:contract-checking:operation:bounds-in-order-check" with:
      """
      value:
        - urn:urn-smith:core:rule:at-least-characters:
            count:
              kind: number
              value: 4
        - urn:urn-smith:core:rule:at-most-items:
            count:
              kind: number
              value: 3
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A lower bound with no number and no upper bound passes
    When I run "urn:urn-smith:contract-checking:operation:bounds-in-order-check" with:
      """
      value:
        - urn:urn-smith:core:rule:at-least-bound: {}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Only the bound of a rule is compared, and no other argument
    When I run "urn:urn-smith:contract-checking:operation:bounds-in-order-check" with:
      """
      value:
        - urn:urn-smith:core:rule:at-least-bound:
            margin:
              kind: number
              value: 9
            bound:
              kind: number
              value: 1
        - urn:urn-smith:core:rule:at-most-bound:
            bound:
              kind: number
              value: 5
      """
    Then the output is "result":
      """
      true
      """
