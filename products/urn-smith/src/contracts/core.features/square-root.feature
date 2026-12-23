Feature: square-root
  The square root of the value, rounded to scale digits by mode.

  Scenario: A perfect square
    When I run "urn:urn-smith:core:operation:square-root" with:
      """
      {"value": 4, "scale": 0, "mode": "down"}
      """
    Then the output is "result":
      """
      2
      """

  Scenario: A root cut down to three digits
    When I run "urn:urn-smith:core:operation:square-root" with:
      """
      {"value": 2, "scale": 3, "mode": "down"}
      """
    Then the output is "result":
      """
      1.414
      """

  Scenario: A root rounded up
    When I run "urn:urn-smith:core:operation:square-root" with:
      """
      {"value": 2, "scale": 2, "mode": "up"}
      """
    Then the output is "result":
      """
      1.42
      """

  Scenario: A negative value
    When I run "urn:urn-smith:core:operation:square-root" with:
      """
      {"value": -1, "scale": 0, "mode": "down"}
      """
    Then the run fails

  Scenario: A root of a value with a fraction
    When I run "urn:urn-smith:core:operation:square-root" with:
      """
      {"value": 6.25, "scale": 3, "mode": "half-even"}
      """
    Then the output is "result":
      """
      2.5
      """

  Scenario: A root of a value with an odd number of fraction digits
    When I run "urn:urn-smith:core:operation:square-root" with:
      """
      {"value": 0.4, "scale": 4, "mode": "down"}
      """
    Then the output is "result":
      """
      0.6324
      """

  Scenario: A root rounded to the nearest, whose next digit is 5 or more
    When I run "urn:urn-smith:core:operation:square-root" with:
      """
      {"value": 7, "scale": 2, "mode": "half-up"}
      """
    Then the output is "result":
      """
      2.65
      """

  Scenario: A root rounded to the nearest, whose next digit is below 5
    When I run "urn:urn-smith:core:operation:square-root" with:
      """
      {"value": 2, "scale": 2, "mode": "half-even"}
      """
    Then the output is "result":
      """
      1.41
      """
