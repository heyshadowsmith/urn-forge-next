Feature: verdict-of
  Invalid when a check failed, then split, then blocked when atomicity failed, and otherwise the band
  Decides what happens to a pull request, from the worst problem down

  Scenario: A failed check wins over all
    When I run "urn:urn-smith-tools:risk-scan:operation:verdict-of" with:
      """
      invalid: 1
      split: true
      atomicity: true
      band: "auto"
      """
    Then the output is "result":
      """
      verdict: "invalid"
      exit-code: 2
      """

  Scenario: A split wins over atomicity
    When I run "urn:urn-smith-tools:risk-scan:operation:verdict-of" with:
      """
      invalid: 0
      split: true
      atomicity: true
      band: "auto"
      """
    Then the output is "result":
      """
      verdict: "split"
      exit-code: 1
      """

  Scenario: A failed atomicity check blocks
    When I run "urn:urn-smith-tools:risk-scan:operation:verdict-of" with:
      """
      invalid: 0
      split: false
      atomicity: true
      band: "auto"
      """
    Then the output is "result":
      """
      verdict: "blocked"
      exit-code: 1
      """

  Scenario: The band when all pass
    When I run "urn:urn-smith-tools:risk-scan:operation:verdict-of" with:
      """
      invalid: 0
      split: false
      atomicity: false
      band: "review"
      """
    Then the output is "result":
      """
      verdict: "review"
      exit-code: 0
      """

  Scenario: An auto band
    When I run "urn:urn-smith-tools:risk-scan:operation:verdict-of" with:
      """
      invalid: 0
      split: false
      atomicity: false
      band: "auto"
      """
    Then the output is "result":
      """
      verdict: "auto"
      exit-code: 0
      """

  Scenario: An elevated band
    When I run "urn:urn-smith-tools:risk-scan:operation:verdict-of" with:
      """
      invalid: 0
      split: false
      atomicity: false
      band: "elevated"
      """
    Then the output is "result":
      """
      verdict: "elevated"
      exit-code: 0
      """

  Scenario: A blocked band exits 1
    When I run "urn:urn-smith-tools:risk-scan:operation:verdict-of" with:
      """
      invalid: 0
      split: false
      atomicity: false
      band: "blocked"
      """
    Then the output is "result":
      """
      verdict: "blocked"
      exit-code: 1
      """
