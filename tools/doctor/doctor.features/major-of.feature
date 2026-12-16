Feature: major-of
  The digits at the start of the version, or 0 when it has none.

  Scenario: A version with a v
    When I run "urn:urn-smith-tools:doctor:operation:major-of" with:
      """
      version: "v24.21.0"
      """
    Then the output is "result":
      """
      24
      """

  Scenario: A range
    When I run "urn:urn-smith-tools:doctor:operation:major-of" with:
      """
      version: "24.x"
      """
    Then the output is "result":
      """
      24
      """

  Scenario: A space at the start
    When I run "urn:urn-smith-tools:doctor:operation:major-of" with:
      """
      version: " 26.0.0"
      """
    Then the output is "result":
      """
      26
      """

  Scenario: A tab at the start
    When I run "urn:urn-smith-tools:doctor:operation:major-of" with:
      """
      version: "\t24"
      """
    Then the output is "result":
      """
      24
      """

  Scenario: A no-break space at the start
    When I run "urn:urn-smith-tools:doctor:operation:major-of" with:
      """
      version: "\u00a024"
      """
    Then the output is "result":
      """
      0
      """

  Scenario: An empty version
    When I run "urn:urn-smith-tools:doctor:operation:major-of" with:
      """
      version: ""
      """
    Then the output is "result":
      """
      0
      """

  Scenario: A range with an operator
    When I run "urn:urn-smith-tools:doctor:operation:major-of" with:
      """
      version: ">=24"
      """
    Then the output is "result":
      """
      0
      """
