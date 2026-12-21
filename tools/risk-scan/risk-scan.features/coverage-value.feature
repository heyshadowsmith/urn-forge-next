Feature: coverage-value
  The measured coverage, or 100 for a file of only types, or 0 for an executable file that a given report lacks, or no value
  Tells a file with no coverage signal from a file that no test runs

  Scenario: A measured file
    When I run "urn:urn-smith-tools:risk-scan:operation:coverage-value" with:
      """
      executable: true
      report: true
      measured: 40
      type-only: false
      """
    Then the output is "result":
      """
      known: true
      value: 40
      """

  Scenario: An executable file that the report lacks
    When I run "urn:urn-smith-tools:risk-scan:operation:coverage-value" with:
      """
      executable: true
      report: true
      type-only: false
      """
    Then the output is "result":
      """
      known: true
      value: 0
      """

  Scenario: A file of only types
    When I run "urn:urn-smith-tools:risk-scan:operation:coverage-value" with:
      """
      executable: true
      report: true
      type-only: true
      """
    Then the output is "result":
      """
      known: true
      value: 100
      """

  Scenario: No report
    When I run "urn:urn-smith-tools:risk-scan:operation:coverage-value" with:
      """
      executable: true
      report: false
      type-only: false
      """
    Then the output is "result":
      """
      known: false
      value: 0
      """

  Scenario: A file that is not executable
    When I run "urn:urn-smith-tools:risk-scan:operation:coverage-value" with:
      """
      executable: false
      report: true
      measured: 70
      type-only: true
      """
    Then the output is "result":
      """
      known: false
      value: 0
      """

  Scenario: A measured file of only types keeps its measure
    When I run "urn:urn-smith-tools:risk-scan:operation:coverage-value" with:
      """
      executable: true
      report: true
      measured: 30
      type-only: true
      """
    Then the output is "result":
      """
      known: true
      value: 30
      """

  Scenario: No report, and a file of only types
    When I run "urn:urn-smith-tools:risk-scan:operation:coverage-value" with:
      """
      executable: true
      report: false
      type-only: true
      """
    Then the output is "result":
      """
      known: true
      value: 100
      """
