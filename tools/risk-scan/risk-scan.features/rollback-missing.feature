Feature: rollback-missing
  True when the band is elevated and the description has no Rollback heading
  Makes each elevated pull request say how to undo it

  Scenario: An elevated band with no Rollback
    When I run "urn:urn-smith-tools:risk-scan:operation:rollback-missing" with:
      """
      band: "elevated"
      body: "Some text"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An elevated band with a Rollback heading
    When I run "urn:urn-smith-tools:risk-scan:operation:rollback-missing" with:
      """
      band: "elevated"
      body: "Intro\n\n## Rollback\n\nRevert it."
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A Rollback heading with more words
    When I run "urn:urn-smith-tools:risk-scan:operation:rollback-missing" with:
      """
      band: "elevated"
      body: "## Rollback plan"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A heading that only starts with Rollback
    When I run "urn:urn-smith-tools:risk-scan:operation:rollback-missing" with:
      """
      band: "elevated"
      body: "## Rollbacks"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A Rollback that is not a heading
    When I run "urn:urn-smith-tools:risk-scan:operation:rollback-missing" with:
      """
      band: "elevated"
      body: "Rollback: revert"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A review band needs no Rollback
    When I run "urn:urn-smith-tools:risk-scan:operation:rollback-missing" with:
      """
      band: "review"
      body: ""
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A blocked band needs no Rollback
    When I run "urn:urn-smith-tools:risk-scan:operation:rollback-missing" with:
      """
      band: "blocked"
      body: ""
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A third-level heading is not the section
    When I run "urn:urn-smith-tools:risk-scan:operation:rollback-missing" with:
      """
      band: "elevated"
      body: "### Rollback"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Spaces after the hashes
    When I run "urn:urn-smith-tools:risk-scan:operation:rollback-missing" with:
      """
      band: "elevated"
      body: "##   Rollback"
      """
    Then the output is "result":
      """
      false
      """
