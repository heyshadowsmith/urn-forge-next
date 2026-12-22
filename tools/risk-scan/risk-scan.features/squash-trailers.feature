Feature: squash-trailers
  The Effect, Risk-Score and Risk-Band trailers of the squash commit, with the strongest Effect of the pull request
  Carries the scan into the history of main

  Scenario: The strongest Effect and the score
    When I run "urn:urn-smith-tools:risk-scan:operation:squash-trailers" with:
      """
      effects: 
        - "none"
        - "additive"
      risk: 18
      band: "review"
      """
    Then the output is "result":
      """
      "Effect: additive\nRisk-Score: 18\nRisk-Band: review"
      """

  Scenario: No Effect is none
    When I run "urn:urn-smith-tools:risk-scan:operation:squash-trailers" with:
      """
      effects: []
      risk: 1
      band: "auto"
      """
    Then the output is "result":
      """
      "Effect: none\nRisk-Score: 1\nRisk-Band: auto"
      """

  Scenario: One Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:squash-trailers" with:
      """
      effects: 
        - "remove"
      risk: 100
      band: "blocked"
      """
    Then the output is "result":
      """
      "Effect: remove\nRisk-Score: 100\nRisk-Band: blocked"
      """
