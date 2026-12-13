Feature: halve
  Half of an even amount, and a failure for an odd one.

  Scenario: An even amount
    When I run "urn:acme:split:operation:halve" with:
      """
      n: 6
      """
    Then the output is "result":
      """
      3
      """

  Scenario: An odd amount
    When I run "urn:acme:split:operation:halve" with:
      """
      n: 7
      """
    Then the run fails
