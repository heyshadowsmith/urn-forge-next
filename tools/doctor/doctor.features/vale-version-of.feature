Feature: vale-version-of
  The first run of three dot-separated numbers in the output, or an empty text.

  Scenario: A plain version
    When I run "urn:urn-smith-tools:doctor:operation:vale-version-of" with:
      """
      vale-output: "vale version 3.29.0\n"
      """
    Then the output is "result":
      """
      3.29.0
      """

  Scenario: A version with a v and a hash
    When I run "urn:urn-smith-tools:doctor:operation:vale-version-of" with:
      """
      vale-output: "vale version v3.12.1 (abc)"
      """
    Then the output is "result":
      """
      3.12.1
      """

  Scenario: No version
    When I run "urn:urn-smith-tools:doctor:operation:vale-version-of" with:
      """
      vale-output: "vale version unknown"
      """
    Then the output is "result":
      """
      ""
      """
