Feature: largest
  The larger of left and right.

  Scenario: The larger of 2 and 5
    When I run "urn:acme:grading:operation:largest" with:
      """
      left: 2
      right: 5
      """
    Then the output is "result":
      """
      """
