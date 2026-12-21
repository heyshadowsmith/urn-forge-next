Feature: band-of
  The band whose range holds the score, or blocked when no range holds it
  Maps a risk score to the band that sets the review

  Scenario: A score of 1
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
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
      rpn: 1
      """
    Then the output is "result":
      """
      "auto"
      """

  Scenario: A score of 12
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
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
      rpn: 12
      """
    Then the output is "result":
      """
      "auto"
      """

  Scenario: A score of 13
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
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
      rpn: 13
      """
    Then the output is "result":
      """
      "review"
      """

  Scenario: A score of 40
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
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
      rpn: 40
      """
    Then the output is "result":
      """
      "review"
      """

  Scenario: A score of 41
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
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
      rpn: 41
      """
    Then the output is "result":
      """
      "elevated"
      """

  Scenario: A score of 75
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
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
      rpn: 75
      """
    Then the output is "result":
      """
      "elevated"
      """

  Scenario: A score of 76
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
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
      rpn: 76
      """
    Then the output is "result":
      """
      "blocked"
      """

  Scenario: A score of 125
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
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
      rpn: 125
      """
    Then the output is "result":
      """
      "blocked"
      """

  Scenario: A score that no range holds
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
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
      rpn: 0
      """
    Then the output is "result":
      """
      "blocked"
      """

  Scenario: A score past every range
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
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
      rpn: 126
      """
    Then the output is "result":
      """
      "blocked"
      """

  Scenario: The first band whose range holds the score wins
    When I run "urn:urn-smith-tools:risk-scan:operation:band-of" with:
      """
      bands: 
        auto: 
          - 1
          - 20
        review: 
          - 5
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      rpn: 10
      """
    Then the output is "result":
      """
      "auto"
      """
