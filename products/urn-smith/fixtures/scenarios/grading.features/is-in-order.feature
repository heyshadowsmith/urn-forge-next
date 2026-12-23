Feature: is-in-order
  True when left is right or less.

  Scenario: 1 is in order with 2
    When I run "urn:acme:grading:operation:is-in-order" with:
      """
      left: 1
      right: 2
      """
    Then the output is "result":
      """
      true
      """

  Scenario: 2 is in order with 2
    When I run "urn:acme:grading:operation:is-in-order" with:
      """
      left: 2
      right: 2
      """
    Then the output is "result":
      """
      true
      """

  Scenario: 2 is not in order with 1
    When I run "urn:acme:grading:operation:is-in-order" with:
      """
      left: 2
      right: 1
      """
    Then the output is "result":
      """
      false
      """
