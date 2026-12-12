Feature: bonus
  n plus 10.

  Scenario: 1 plus 10 is 11
    When I run "urn:acme:grading:operation:bonus" with:
      """
      n: 1
      """
    Then the output is "result":
      """
      11
      """
