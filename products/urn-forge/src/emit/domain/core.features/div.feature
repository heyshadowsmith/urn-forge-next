Feature: div
  The dividend divided by the divisor, rounded to scale digits by mode.

  Scenario: An exact quotient
    When I run "urn:urn-forge:core:operation:div" with:
      """
      {"dividend": 10, "divisor": 4, "scale": 1, "mode": "down"}
      """
    Then the output is "result":
      """
      2.5
      """

  Scenario: A quotient cut down to two digits
    When I run "urn:urn-forge:core:operation:div" with:
      """
      {"dividend": 2, "divisor": 3, "scale": 2, "mode": "down"}
      """
    Then the output is "result":
      """
      0.66
      """

  Scenario: A quotient rounded half up
    When I run "urn:urn-forge:core:operation:div" with:
      """
      {"dividend": 2, "divisor": 3, "scale": 2, "mode": "half-up"}
      """
    Then the output is "result":
      """
      0.67
      """

  Scenario: A quotient rounded up
    When I run "urn:urn-forge:core:operation:div" with:
      """
      {"dividend": 1, "divisor": 3, "scale": 0, "mode": "up"}
      """
    Then the output is "result":
      """
      1
      """

  Scenario: A divisor of 0
    When I run "urn:urn-forge:core:operation:div" with:
      """
      {"dividend": 1, "divisor": 0, "scale": 0, "mode": "down"}
      """
    Then the run fails
