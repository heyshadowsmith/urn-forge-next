Feature: fail
  Fails the evaluation with the reason.

  Scenario: Any reason
    When I run "urn:urn-smith:core:operation:fail" with:
      """
      {"because": "stop"}
      """
    Then the run fails
