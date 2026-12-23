Feature: rule-uses
  The rules that a part uses, and the bounds that they set.

  Scenario: A rule use of two rules is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-use" with:
      """
      urn:urn-smith:core:rule:at-least-bound:
        bound: 0
      urn:urn-smith:core:rule:at-most-bound:
        bound: 9
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:one-entry"

  Scenario: A rule use that does not name a rule by its URN is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-use" with:
      """
      none: none
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: An argument name with a capital letter is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-use" with:
      """
      urn:urn-smith:core:rule:at-least-bound:
        Bound: 0
      """
    Then the value is refused by "urn:urn-smith:core:rule:matches-pattern"

  Scenario: A minimum and an exclusive minimum are refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound:
          bound: 0
      - urn:urn-smith:core:rule:more-than-bound:
          bound: 1
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:one-bound-per-side"

  Scenario: Two maximum lengths are refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-most-characters:
          count: 5
      - urn:urn-smith:core:rule:at-most-characters:
          count: 9
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:one-bound-per-side"

  Scenario: A minimum above the maximum by the smallest step is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound:
          bound: 10
      - urn:urn-smith:core:rule:at-most-bound:
          bound: 9.99999999999999999999
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: A minimum of entries above the maximum is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-entries:
          count: 4
      - urn:urn-smith:core:rule:at-most-entries:
          count: 3
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: A bound that is not a number is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound:
          bound: '1'
      - urn:urn-smith:core:rule:at-most-bound:
          bound: 9
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: A lower bound with no number is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound: none
      - urn:urn-smith:core:rule:at-most-bound:
          bound: 9
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: An upper bound with no number is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound:
          bound: 1
      - urn:urn-smith:core:rule:at-most-bound: none
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: Two exclusive bounds at the same number are refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:more-than-bound:
          bound: 5
      - urn:urn-smith:core:rule:less-than-bound:
          bound: 5
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: A minimum at an exclusive maximum is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:at-least-bound:
          bound: 5
      - urn:urn-smith:core:rule:less-than-bound:
          bound: 5
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: An exclusive minimum at a maximum is refused
    When I check a "urn:urn-smith:contract-checking:definition:rule-uses" with:
      """
      - urn:urn-smith:core:rule:more-than-bound:
          bound: 5
      - urn:urn-smith:core:rule:at-most-bound:
          bound: 5
      """
    Then the value is refused by "urn:urn-smith:contract-checking:rule:bounds-in-order"

  Scenario: One bound on each side of each measure passes
    When I run "urn:urn-smith:contract-checking:operation:one-bound-per-side-check" with:
      """
      value:
        - urn:urn-smith:core:rule:at-least-bound:
            bound: 0
        - urn:urn-smith:core:rule:at-least-characters:
            count: 1
        - urn:urn-smith:core:rule:at-most-bound:
            bound: 9
        - urn:urn-smith:core:rule:at-most-items:
            count: 3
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
            bound: 5
        - urn:urn-smith:core:rule:at-most-bound:
            bound: 5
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
            bound: 4.9
        - urn:urn-smith:core:rule:less-than-bound:
            bound: 5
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
            count: 4
        - urn:urn-smith:core:rule:at-most-items:
            count: 3
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A lower bound with no number and no upper bound passes
    When I run "urn:urn-smith:contract-checking:operation:bounds-in-order-check" with:
      """
      value:
        - urn:urn-smith:core:rule:at-least-bound: none
      """
    Then the output is "result":
      """
      true
      """
