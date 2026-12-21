Feature: score-group
  The highest risk score of the files, with review for a Severity of 4, elevated for 5, and blocked for a Severity of 4 or more with a Detection of 5
  Scores a whole pull request by its riskiest file, with floors for severe changes

  Scenario: No file
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: []
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 0
      band: "auto"
      overrides: []
      """

  Scenario: The highest risk score
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: 
        - 
          s: 3
          d: 3
          rpn: 27
        - 
          s: 2
          d: 2
          rpn: 8
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 27
      band: "review"
      overrides: []
      """

  Scenario: A Severity of 4 needs review
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: 
        - 
          s: 4
          d: 1
          rpn: 4
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 4
      band: "review"
      overrides: 
        - "S4_min_review"
      """

  Scenario: A Severity of 3 sets no floor
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: 
        - 
          s: 3
          d: 1
          rpn: 3
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 3
      band: "auto"
      overrides: []
      """

  Scenario: A Severity of 5 needs elevated
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: 
        - 
          s: 5
          d: 1
          rpn: 5
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 5
      band: "elevated"
      overrides: 
        - "S4_min_review"
        - "S5_min_elevated"
      """

  Scenario: A Severity of 4 with a Detection of 5 is blocked
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: 
        - 
          s: 4
          d: 5
          rpn: 20
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 20
      band: "blocked"
      overrides: 
        - "S4_min_review"
        - "S4_D5_blocked"
      """

  Scenario: A Severity of 3 with a Detection of 5 sets no floor
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: 
        - 
          s: 3
          d: 5
          rpn: 15
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 15
      band: "review"
      overrides: []
      """

  Scenario: A floor never lowers a band
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: 
        - 
          s: 4
          d: 2
          rpn: 80
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 80
      band: "blocked"
      overrides: 
        - "S4_min_review"
      """

  Scenario: Every override
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: 
        - 
          s: 5
          d: 5
          rpn: 25
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 25
      band: "blocked"
      overrides: 
        - "S4_min_review"
        - "S5_min_elevated"
        - "S4_D5_blocked"
      """

  Scenario: A Severity of 4 and a Detection of 5 in different files
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: 
        - 
          s: 4
          d: 1
          rpn: 4
        - 
          s: 2
          d: 5
          rpn: 10
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 10
      band: "review"
      overrides: 
        - "S4_min_review"
      """

  Scenario: No file scores as a risk of 1
    When I run "urn:urn-smith-tools:risk-scan:operation:score-group" with:
      """
      units: []
      bands: 
        auto: 
          - 1
          - 1
        review: 
          - 2
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      risk: 0
      band: "auto"
      overrides: []
      """
