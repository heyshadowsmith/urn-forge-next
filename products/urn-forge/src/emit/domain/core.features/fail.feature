Feature: fail
  Fails the evaluation with the reason.

  Scenario: Any reason
    When I run "urn:urn-forge:core:operation:fail" with:
      """
      {"because": "stop"}
      """
    Then the run fails
