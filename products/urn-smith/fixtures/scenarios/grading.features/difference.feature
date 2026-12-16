Feature: difference
  How far left is from right, as a count.

  Scenario: 5 is 3 ahead of 2
    When I run "urn:acme:grading:operation:difference" with:
      """
      left: 5
      right: 2
      """
    Then the output is "ahead":
      """
      3
      """
