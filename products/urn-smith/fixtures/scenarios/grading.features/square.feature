Feature: square
  n times n.

  Scenario: 3 times 3 is 9
    When I run "urn:acme:grading:operation:square" with:
      """
      n: 3
      """
    Then the output is "result":
      """
      9
      """
