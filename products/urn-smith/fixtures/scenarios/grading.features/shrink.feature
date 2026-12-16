Feature: shrink
  n minus 10, or 0 when n is below 10.

  Scenario: 15 shrinks to 5
    When I run "urn:acme:grading:operation:shrink" with:
      """
      n: 15
      """
    Then the output is "result":
      """
      5
      """
