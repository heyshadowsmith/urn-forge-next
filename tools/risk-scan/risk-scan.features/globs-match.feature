Feature: globs-match
  True when the last pattern that hits the path is not a negation
  Lets a later negation, such as !*.test.ts, take a path back out of a list

  Scenario: No pattern
    When I run "urn:urn-smith-tools:risk-scan:operation:globs-match" with:
      """
      hits: []
      """
    Then the output is "result":
      """
      false
      """

  Scenario: One pattern that hits
    When I run "urn:urn-smith-tools:risk-scan:operation:globs-match" with:
      """
      hits:
        - negated: false
          hit: true
      """
    Then the output is "result":
      """
      true
      """

  Scenario: One pattern that misses
    When I run "urn:urn-smith-tools:risk-scan:operation:globs-match" with:
      """
      hits:
        - negated: false
          hit: false
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A later negation that hits wins
    When I run "urn:urn-smith-tools:risk-scan:operation:globs-match" with:
      """
      hits:
        - negated: false
          hit: true
        - negated: true
          hit: true
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A later negation that misses changes nothing
    When I run "urn:urn-smith-tools:risk-scan:operation:globs-match" with:
      """
      hits:
        - negated: false
          hit: true
        - negated: true
          hit: false
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A later pattern that hits wins over a negation
    When I run "urn:urn-smith-tools:risk-scan:operation:globs-match" with:
      """
      hits:
        - negated: true
          hit: true
        - negated: false
          hit: true
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A later pattern that misses changes nothing
    When I run "urn:urn-smith-tools:risk-scan:operation:globs-match" with:
      """
      hits:
        - negated: false
          hit: true
        - negated: false
          hit: false
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A negation alone
    When I run "urn:urn-smith-tools:risk-scan:operation:globs-match" with:
      """
      hits:
        - negated: true
          hit: true
      """
    Then the output is "result":
      """
      false
      """
