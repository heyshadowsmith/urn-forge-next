Feature: pick-tier
  The highest tier whose globs match the path, or the fallback
  Gives each path the tier of the most important part that names it

  Scenario: No tier
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-tier" with:
      """
      tiers: []
      fallback: 3
      """
    Then the output is "result":
      """
      tier: 3
      matched: false
      """

  Scenario: No tier matches
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-tier" with:
      """
      tiers:
        - tier: 5
          matched: false
        - tier: 2
          matched: false
      fallback: 4
      """
    Then the output is "result":
      """
      tier: 4
      matched: false
      """

  Scenario: One tier matches
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-tier" with:
      """
      tiers:
        - tier: 5
          matched: false
        - tier: 2
          matched: true
        - tier: 1
          matched: false
      fallback: 3
      """
    Then the output is "result":
      """
      tier: 2
      matched: true
      """

  Scenario: The highest tier that matches wins, in any order
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-tier" with:
      """
      tiers:
        - tier: 1
          matched: true
        - tier: 5
          matched: true
        - tier: 2
          matched: true
      fallback: 3
      """
    Then the output is "result":
      """
      tier: 5
      matched: true
      """

  Scenario: A higher tier that does not match loses
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-tier" with:
      """
      tiers:
        - tier: 5
          matched: false
        - tier: 1
          matched: true
      fallback: 3
      """
    Then the output is "result":
      """
      tier: 1
      matched: true
      """

  Scenario: A lower tier after a higher one
    When I run "urn:urn-smith-tools:risk-scan:operation:pick-tier" with:
      """
      tiers:
        - tier: 4
          matched: true
        - tier: 2
          matched: true
      fallback: 3
      """
    Then the output is "result":
      """
      tier: 4
      matched: true
      """
