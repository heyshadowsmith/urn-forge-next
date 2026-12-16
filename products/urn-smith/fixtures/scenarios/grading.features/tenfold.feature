Feature: tenfold
  Ten times n.

  Scenario: Ten times 2 is 20
    When I run "urn:acme:grading:operation:tenfold" with:
      """
      n: 2
      """
    Then the output is "result":
