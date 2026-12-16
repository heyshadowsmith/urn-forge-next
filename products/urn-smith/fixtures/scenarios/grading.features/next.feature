Feature: next
  n plus 1, but at most 100.

  Scenario: The count after 0 is 1
    When I run "urn:acme:grading:operation:next" with:
      """
      n: 0
      """
    Then the output is "result":
      """
      1
      """
