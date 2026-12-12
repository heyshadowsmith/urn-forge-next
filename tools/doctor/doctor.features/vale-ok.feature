Feature: vale-ok
  True when the Vale version in the output is the pinned version.

  Scenario: The pinned version
    When I run "urn:urn-forge:doctor:operation:vale-ok" with:
      """
      vale-wanted: "3.29.0"
      vale-output: "vale version 3.29.0"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Another version
    When I run "urn:urn-forge:doctor:operation:vale-ok" with:
      """
      vale-wanted: "3.29.0"
      vale-output: "vale version 3.12.0"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: No version
    When I run "urn:urn-forge:doctor:operation:vale-ok" with:
      """
      vale-wanted: "3.29.0"
      vale-output: "vale version unknown"
      """
    Then the output is "result":
      """
      false
      """
