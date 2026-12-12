Feature: decrement
  n minus 1, or 0 when n is 0.

  Scenario: 0 stays 0
    When I run "urn:acme:grading:operation:decrement" with:
      """
      n: 0
      """
    Then the output is "result":
      """
      0
      """
