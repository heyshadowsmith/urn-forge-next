Feature: multiple-of-factor-check
  True when the value is a whole number of times the factor.

  Scenario: Six is two times three
    When I run "urn:urn-smith:core:operation:multiple-of-factor-check" with:
      """
      {"value": 6, "factor": 3}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A value below zero is a whole number of times the factor
    When I run "urn:urn-smith:core:operation:multiple-of-factor-check" with:
      """
      {"value": -0.4, "factor": 0.2}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Seven is not a whole number of times three
    When I run "urn:urn-smith:core:operation:multiple-of-factor-check" with:
      """
      {"value": 7, "factor": 3}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Half of the factor is not a whole number of times the factor
    When I run "urn:urn-smith:core:operation:multiple-of-factor-check" with:
      """
      {"value": 1, "factor": 2}
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A factor with more digits after the point than the value
    When I run "urn:urn-smith:core:operation:multiple-of-factor-check" with:
      """
      {"value": 1, "factor": 0.25}
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A value with more digits after the point than the factor
    When I run "urn:urn-smith:core:operation:multiple-of-factor-check" with:
      """
      {"value": 1.2, "factor": 2}
      """
    Then the output is "result":
      """
      false
      """
