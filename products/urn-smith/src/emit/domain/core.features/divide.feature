Feature: divide
  The dividend divided by the divisor, rounded to scale digits by mode.

  Scenario: An exact quotient
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 10, "divisor": 4, "scale": 1, "mode": "down"}
      """
    Then the output is "result":
      """
      2.5
      """

  Scenario: A quotient cut down to two digits
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 2, "divisor": 3, "scale": 2, "mode": "down"}
      """
    Then the output is "result":
      """
      0.66
      """

  Scenario: A quotient rounded half up
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 2, "divisor": 3, "scale": 2, "mode": "half-up"}
      """
    Then the output is "result":
      """
      0.67
      """

  Scenario: A quotient rounded up
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 1, "divisor": 3, "scale": 0, "mode": "up"}
      """
    Then the output is "result":
      """
      1
      """

  Scenario: A divisor of 0
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 1, "divisor": 0, "scale": 0, "mode": "down"}
      """
    Then the run fails

  Scenario: A tie rounded half up
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 5, "divisor": 2, "scale": 0, "mode": "half-up"}
      """
    Then the output is "result":
      """
      3
      """

  Scenario: A negative tie rounded half up, away from 0
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": -5, "divisor": 2, "scale": 0, "mode": "half-up"}
      """
    Then the output is "result":
      """
      -3
      """

  Scenario: A tie rounded half even down to an even digit
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 5, "divisor": 2, "scale": 0, "mode": "half-even"}
      """
    Then the output is "result":
      """
      2
      """

  Scenario: A tie rounded half even up to an even digit
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 7, "divisor": 2, "scale": 0, "mode": "half-even"}
      """
    Then the output is "result":
      """
      4
      """

  Scenario: A quotient below the tie rounded half even
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 10, "divisor": 3, "scale": 0, "mode": "half-even"}
      """
    Then the output is "result":
      """
      3
      """

  Scenario: A negative quotient cut down toward 0
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": -5, "divisor": 2, "scale": 0, "mode": "down"}
      """
    Then the output is "result":
      """
      -2
      """

  Scenario: A negative quotient rounded up, away from 0
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": -5, "divisor": 2, "scale": 0, "mode": "up"}
      """
    Then the output is "result":
      """
      -3
      """

  Scenario: A negative quotient rounded to the floor
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": -5, "divisor": 2, "scale": 0, "mode": "floor"}
      """
    Then the output is "result":
      """
      -3
      """

  Scenario: A negative quotient rounded to the ceiling
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": -5, "divisor": 2, "scale": 0, "mode": "ceiling"}
      """
    Then the output is "result":
      """
      -2
      """

  Scenario: A quotient rounded to the floor
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 5, "divisor": 2, "scale": 0, "mode": "floor"}
      """
    Then the output is "result":
      """
      2
      """

  Scenario: A quotient rounded to the ceiling
    When I run "urn:urn-smith:core:operation:divide" with:
      """
      {"dividend": 5, "divisor": 2, "scale": 0, "mode": "ceiling"}
      """
    Then the output is "result":
      """
      3
      """
