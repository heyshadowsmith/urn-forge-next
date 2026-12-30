Feature: length
  The end minus the start.

  Scenario: A span from 1 to 3 has the length 2
    When I run "urn:acme:spans:operation:length" with:
      """
      start: 1
      end: 3
      """
    Then the output is "result":
      """
      2
      """

  Scenario: A span from the least count
    When I run "urn:acme:spans:operation:length" with:
      """
      start: 0
      end: 3
      """
    Then the output is "result":
      """
      3
      """

  Scenario: A start below zero is refused by its definition
    When I run "urn:acme:spans:operation:length" with:
      """
      start: -1
      end: 3
      """
    Then the input is refused by "urn:urn-smith:core:rule:at-least-bound"

  Scenario: A start after the end is refused by the rule of the operation
    When I run "urn:acme:spans:operation:length" with:
      """
      start: 3
      end: 1
      """
    Then the input is refused by "urn:acme:spans:rule:ordered"

  Scenario: A count with a fraction is refused
    When I check a "urn:acme:spans:definition:count" with:
      """
      1.5
      """
    Then the value is refused by "urn:urn-smith:core:rule:at-most-fraction-digits"

