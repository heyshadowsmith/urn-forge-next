Feature: cube
  n times n times n.

  Scenario: 2 cubed is 8
    When I run "urn:acme:grading:operation:cube" with:
      """
      n: 2
      """
    Then the output is "result":
      """
      8
      """
