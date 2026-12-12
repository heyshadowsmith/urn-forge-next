Feature: smallest
  The smaller of left and right.

  Scenario: The smaller of two counts
    When I run "urn:acme:grading:operation:smallest" with:
      """
      """
    Then the output is "result":
      """
      2
      """
