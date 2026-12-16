Feature: increment
  n plus 1.

  Scenario: 3 plus 1 is 4
    When I run "urn:acme:grading:operation:increment" with:
      """
      n: 3
      """
    Then the output is "result":
      """
      4
      """
