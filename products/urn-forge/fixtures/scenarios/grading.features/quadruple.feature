Feature: quadruple
  Four times n.

  Scenario: Four times 2 is not a count
    When I run "urn:acme:grading:operation:quadruple" with:
      """
      n: 2
      """
    Then the output is "result":
      """
      -8
      """
