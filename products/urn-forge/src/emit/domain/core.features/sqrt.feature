Feature: sqrt
  The square root of the value, rounded to scale digits by mode.

  Scenario: A perfect square
    When I run "urn:urn-forge:core:operation:sqrt" with:
      """
      {"value": 4, "scale": 0, "mode": "down"}
      """
    Then the output is "result":
      """
      2
      """

  Scenario: A root cut down to three digits
    When I run "urn:urn-forge:core:operation:sqrt" with:
      """
      {"value": 2, "scale": 3, "mode": "down"}
      """
    Then the output is "result":
      """
      1.414
      """

  Scenario: A root rounded up
    When I run "urn:urn-forge:core:operation:sqrt" with:
      """
      {"value": 2, "scale": 2, "mode": "up"}
      """
    Then the output is "result":
      """
      1.42
      """

  Scenario: A negative value
    When I run "urn:urn-forge:core:operation:sqrt" with:
      """
      {"value": -1, "scale": 0, "mode": "down"}
      """
    Then the run fails
