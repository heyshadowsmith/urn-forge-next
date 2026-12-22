Feature: is-ahead
  True when left is right or more.

  Scenario: 5 is ahead of 2
    When I run "urn:acme:grading:operation:is-ahead" with:
      """
      left: 5
      right: 2
      """
    Then the output is "result":
      """
      true
      """
