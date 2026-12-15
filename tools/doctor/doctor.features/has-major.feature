Feature: has-major
  True when the version, after any spaces at its start, starts with digits after an optional v.

  Scenario: A version with a v
    When I run "urn:urn-smith-tools:doctor:operation:has-major" with:
      """
      version: "v24.21.0"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A range
    When I run "urn:urn-smith-tools:doctor:operation:has-major" with:
      """
      version: "24.x"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A space at the start
    When I run "urn:urn-smith-tools:doctor:operation:has-major" with:
      """
      version: " 26.0.0"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A tab at the start
    When I run "urn:urn-smith-tools:doctor:operation:has-major" with:
      """
      version: "\t24"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A no-break space at the start
    When I run "urn:urn-smith-tools:doctor:operation:has-major" with:
      """
      version: "\u00a024"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An empty version
    When I run "urn:urn-smith-tools:doctor:operation:has-major" with:
      """
      version: ""
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A range with an operator
    When I run "urn:urn-smith-tools:doctor:operation:has-major" with:
      """
      version: ">=24"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Only a v
    When I run "urn:urn-smith-tools:doctor:operation:has-major" with:
      """
      version: "v"
      """
    Then the output is "result":
      """
      false
      """
