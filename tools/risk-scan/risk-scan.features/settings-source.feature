Feature: settings-source
  The copy of the base when the base has one, then the copy of the head
  Keeps a pull request from loosening the rules that check it

  Scenario: Both copies read the base
    When I run "urn:urn-smith-tools:risk-scan:operation:settings-source" with:
      """
      on-base: true
      on-head: true
      """
    Then the output is "result":
      """
      "base"
      """

  Scenario: A head that removes the settings still answers to the base
    When I run "urn:urn-smith-tools:risk-scan:operation:settings-source" with:
      """
      on-base: true
      on-head: false
      """
    Then the output is "result":
      """
      "base"
      """

  Scenario: The first pull request with settings reads its own copy
    When I run "urn:urn-smith-tools:risk-scan:operation:settings-source" with:
      """
      on-base: false
      on-head: true
      """
    Then the output is "result":
      """
      "head"
      """

  Scenario: No copy
    When I run "urn:urn-smith-tools:risk-scan:operation:settings-source" with:
      """
      on-base: false
      on-head: false
      """
    Then the output is "result":
      """
      "none"
      """
