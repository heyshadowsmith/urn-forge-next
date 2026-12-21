Feature: unit-effect
  The strongest Effect of the commits of a file, and none for a test, a docs file or a lockfile that comes with its manifest
  Finds the Effect that the scan checks for each file

  Scenario: A file with no commit Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-effect" with:
      """
      surface: "code"
      lockfile: false
      effects: []
      """
    Then the output is "result":
      """
      declared: "none"
      effect: "none"
      companion: false
      """

  Scenario: The strongest Effect of its commits
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-effect" with:
      """
      surface: "code"
      lockfile: false
      effects: 
        - "additive"
        - "modify"
        - "none"
      """
    Then the output is "result":
      """
      declared: "modify"
      effect: "modify"
      companion: false
      """

  Scenario: A removal wins
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-effect" with:
      """
      surface: "config"
      lockfile: false
      effects: 
        - "modify"
        - "remove"
        - "additive"
      """
    Then the output is "result":
      """
      declared: "remove"
      effect: "remove"
      companion: false
      """

  Scenario: The first of two equal Effects
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-effect" with:
      """
      surface: "code"
      lockfile: false
      effects: 
        - "additive"
        - "additive"
      """
    Then the output is "result":
      """
      declared: "additive"
      effect: "additive"
      companion: false
      """

  Scenario: A test file is checked as none
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-effect" with:
      """
      surface: "test"
      lockfile: false
      effects: 
        - "modify"
      """
    Then the output is "result":
      """
      declared: "modify"
      effect: "none"
      companion: true
      """

  Scenario: A docs file is checked as none
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-effect" with:
      """
      surface: "docs"
      lockfile: false
      effects: 
        - "additive"
      """
    Then the output is "result":
      """
      declared: "additive"
      effect: "none"
      companion: true
      """

  Scenario: A lockfile with its manifest is checked as none
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-effect" with:
      """
      surface: "deps"
      lockfile: true
      effects: 
        - "modify"
      """
    Then the output is "result":
      """
      declared: "modify"
      effect: "none"
      companion: true
      """

  Scenario: A deps file without its lockfile keeps its Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-effect" with:
      """
      surface: "deps"
      lockfile: false
      effects: 
        - "modify"
      """
    Then the output is "result":
      """
      declared: "modify"
      effect: "modify"
      companion: false
      """

  Scenario: A build file keeps its Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-effect" with:
      """
      surface: "build"
      lockfile: false
      effects: 
        - "remove"
      """
    Then the output is "result":
      """
      declared: "remove"
      effect: "remove"
      companion: false
      """
