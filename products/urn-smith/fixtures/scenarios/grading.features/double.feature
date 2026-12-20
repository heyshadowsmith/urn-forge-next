Feature: double
  Two times n.

  Scenario: Two times 2 is 4
    When I run "urn:acme:grading:operation:double" with:
      """
      n: 2
      """
    Then the output is "result":
      """
      4
      """

  Scenario: Two times 3 is 6
    When I run "urn:acme:grading:operation:double" with:
      """
      n: 3
      """
    Then the output is "result":
      """
      6
      """

  Scenario: A count below zero is refused
    When I run "urn:acme:grading:operation:double" with:
      """
      n: -1
      """
    Then the input is refused by "urn:urn-smith:core:rule:at-least-bound"

  Scenario: A count with a fraction is refused
    When I check a "urn:acme:grading:definition:count" with:
      """
      1.5
      """
    Then the value is refused by "urn:urn-smith:core:rule:at-most-fraction-digits"
