Feature: diff-coverage
  The share of the added lines that the report knows that tests ran, rounded down, or 100 when it knows none of them
  Gives Detection credit for added code that a test runs

  Scenario: Half of the executable lines run
    When I run "urn:urn-smith-tools:risk-scan:operation:diff-coverage" with:
      """
      coverage:
        - path: "a.ts"
          lines:
            - line: 1
              hits: 1
            - line: 2
              hits: 0
            - line: 4
              hits: 5
      path: "a.ts"
      added:
        - 1
        - 2
        - 3
      """
    Then the output is "result":
      """
      measured: true
      percent: 50
      """

  Scenario: No added line is executable
    When I run "urn:urn-smith-tools:risk-scan:operation:diff-coverage" with:
      """
      coverage:
        - path: "a.ts"
          lines:
            - line: 1
              hits: 1
            - line: 2
              hits: 0
            - line: 4
              hits: 5
      path: "a.ts"
      added:
        - 3
      """
    Then the output is "result":
      """
      measured: true
      percent: 100
      """

  Scenario: A file that the report lacks
    When I run "urn:urn-smith-tools:risk-scan:operation:diff-coverage" with:
      """
      coverage:
        - path: "a.ts"
          lines:
            - line: 1
              hits: 1
            - line: 2
              hits: 0
            - line: 4
              hits: 5
      path: "b.ts"
      added:
        - 1
      """
    Then the output is "result":
      """
      measured: false
      percent: 0
      """

  Scenario: A share is rounded down
    When I run "urn:urn-smith-tools:risk-scan:operation:diff-coverage" with:
      """
      coverage:
        - path: "a.ts"
          lines:
            - line: 1
              hits: 1
            - line: 2
              hits: 0
            - line: 4
              hits: 5
      path: "a.ts"
      added:
        - 1
        - 2
        - 4
      """
    Then the output is "result":
      """
      measured: true
      percent: 66
      """

  Scenario: Every line runs
    When I run "urn:urn-smith-tools:risk-scan:operation:diff-coverage" with:
      """
      coverage:
        - path: "a.ts"
          lines:
            - line: 1
              hits: 1
            - line: 2
              hits: 0
            - line: 4
              hits: 5
      path: "a.ts"
      added:
        - 1
        - 4
      """
    Then the output is "result":
      """
      measured: true
      percent: 100
      """

  Scenario: No line runs
    When I run "urn:urn-smith-tools:risk-scan:operation:diff-coverage" with:
      """
      coverage:
        - path: "a.ts"
          lines:
            - line: 1
              hits: 1
            - line: 2
              hits: 0
            - line: 4
              hits: 5
      path: "a.ts"
      added:
        - 2
      """
    Then the output is "result":
      """
      measured: true
      percent: 0
      """

  Scenario: No added line
    When I run "urn:urn-smith-tools:risk-scan:operation:diff-coverage" with:
      """
      coverage:
        - path: "a.ts"
          lines:
            - line: 1
              hits: 1
            - line: 2
              hits: 0
            - line: 4
              hits: 5
      path: "a.ts"
      added: []
      """
    Then the output is "result":
      """
      measured: true
      percent: 100
      """

  Scenario: The lowest line number is a line like each other
    When I run "urn:urn-smith-tools:risk-scan:operation:diff-coverage" with:
      """
      coverage:
        - path: "a.ts"
          lines:
            - line: 0
              hits: 1
      path: "a.ts"
      added:
        - 0
      """
    Then the output is "result":
      """
      measured: true
      percent: 100
      """
