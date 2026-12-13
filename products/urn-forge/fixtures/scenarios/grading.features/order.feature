Feature: order
  The smaller of left and right as first, or the larger as second when right is smaller.

  Scenario: 1 comes before 2
    When I run "urn:acme:grading:operation:order" with:
      """
      left: 1
      right: 2
      """
    Then the output is "first":
      """
      1
      """

  Scenario: 1 is not second to 2
    When I run "urn:acme:grading:operation:order" with:
      """
      left: 1
      right: 2
      """
    Then the output is "second":
      """
      1
      """
