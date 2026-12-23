Feature: homogeneity
  H1 for more than one Effect, H2 for a top band diluted by other lines, H3 for schema with other files, and H4 for code that names a contract that changes
  Finds a pull request that must split into safer parts

  Scenario: No file
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: []
      """

  Scenario: One Effect and one band
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      """

  Scenario: Two Effects
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "additive"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: 
        - "H1"
      effects: 
        - "additive"
        - "modify"
      """

  Scenario: Effects sort from weakest to strongest
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "remove"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "none"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "c.ts"
          companion: false
          effect: "additive"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "d.ts"
          companion: false
          effect: "remove"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: 
        - "H1"
      effects: 
        - "none"
        - "additive"
        - "remove"
      """

  Scenario: A file that only comes with a change has no Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "a.test.ts"
          companion: true
          effect: "none"
          band: "auto"
          surface: "test"
          logic: 10
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      """

  Scenario: A pure move of a build file has no Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "b.mjs"
          companion: false
          effect: "none"
          band: "review"
          surface: "build"
          logic: 10
          moved-unchanged: true
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      """

  Scenario: A pure move of code keeps its Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "none"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: true
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: 
        - "H1"
      effects: 
        - "none"
        - "modify"
      """

  Scenario: A build file that moves with changes keeps its Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "b.mjs"
          companion: false
          effect: "none"
          band: "review"
          surface: "build"
          logic: 10
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: 
        - "H1"
      effects: 
        - "none"
        - "modify"
      """

  Scenario: A top band that holds most lines
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "elevated"
          surface: "code"
          logic: 60
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 40
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      top-band-share: 0.6
      """

  Scenario: A top band diluted by many lines
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "elevated"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 300
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: 
        - "H2"
      effects: 
        - "modify"
      top-band-share: 0.032
      """

  Scenario: A diluted top band under the line minimum
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "elevated"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 100
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      top-band-share: 0.091
      """

  Scenario: A diluted top band one line past the minimum
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "elevated"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 101
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: 
        - "H2"
      effects: 
        - "modify"
      top-band-share: 0.09
      """

  Scenario: A top band at the share limit
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "blocked"
          surface: "code"
          logic: 200
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 200
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 10
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      top-band-share: 0.5
      """

  Scenario: A top band just under the share limit
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "blocked"
          surface: "code"
          logic: 199
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 201
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 10
      """
    Then the output is "result":
      """
      failed: 
        - "H2"
      effects: 
        - "modify"
      top-band-share: 0.498
      """

  Scenario: Bands with no logic lines
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "elevated"
          surface: "code"
          logic: 0
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 0
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      top-band-share: 1
      """

  Scenario: The share rounds to three places
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "auto"
          surface: "code"
          logic: 1
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 2
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      top-band-share: 0.667
      """

  Scenario: The strictest band is the top
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "auto"
          surface: "code"
          logic: 5
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "blocked"
          surface: "code"
          logic: 1
          moved-unchanged: false
          references: []
        - path: "c.ts"
          companion: false
          effect: "modify"
          band: "elevated"
          surface: "code"
          logic: 4
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 1
      """
    Then the output is "result":
      """
      failed: 
        - "H2"
      effects: 
        - "modify"
      top-band-share: 0.1
      """

  Scenario: A file that only comes with a change has no band
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "a.md"
          companion: true
          effect: "none"
          band: "auto"
          surface: "docs"
          logic: 10
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      """

  Scenario: Schema with code
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "m.sql"
          companion: false
          effect: "modify"
          band: "review"
          surface: "schema"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: 
        - "H3"
      effects: 
        - "modify"
      """

  Scenario: Schema alone
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "m.sql"
          companion: false
          effect: "modify"
          band: "review"
          surface: "schema"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "n.sql"
          companion: false
          effect: "modify"
          band: "review"
          surface: "schema"
          logic: 10
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      """

  Scenario: Schema with a test
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "m.sql"
          companion: false
          effect: "modify"
          band: "review"
          surface: "schema"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "m.test.ts"
          companion: true
          effect: "none"
          band: "review"
          surface: "test"
          logic: 10
          moved-unchanged: false
          references: []
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      """

  Scenario: Code that names a modified contract
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "api.yaml"
          companion: false
          effect: "modify"
          band: "review"
          surface: "contract"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: 
            - "api.yaml"
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: 
        - "H4"
      effects: 
        - "modify"
      """

  Scenario: Code that names a removed contract
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "api.yaml"
          companion: false
          effect: "remove"
          band: "review"
          surface: "contract"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "a.ts"
          companion: false
          effect: "remove"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: 
            - "api.yaml"
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: 
        - "H4"
      effects: 
        - "remove"
      """

  Scenario: Code that names an added contract
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "api.yaml"
          companion: false
          effect: "additive"
          band: "review"
          surface: "contract"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "a.ts"
          companion: false
          effect: "additive"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: 
            - "api.yaml"
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "additive"
      """

  Scenario: A contract that names itself
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "api.yaml"
          companion: false
          effect: "modify"
          band: "review"
          surface: "contract"
          logic: 10
          moved-unchanged: false
          references: 
            - "api.yaml"
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      """

  Scenario: A test that names a contract
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "api.yaml"
          companion: false
          effect: "modify"
          band: "review"
          surface: "contract"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "a.test.ts"
          companion: true
          effect: "none"
          band: "review"
          surface: "test"
          logic: 10
          moved-unchanged: false
          references: 
            - "api.yaml"
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      """

  Scenario: Code that names another path
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "api.yaml"
          companion: false
          effect: "modify"
          band: "review"
          surface: "contract"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: 
            - "other.yaml"
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects: 
        - "modify"
      """

  Scenario: Every rule
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units: 
        - path: "api.yaml"
          companion: false
          effect: "modify"
          band: "blocked"
          surface: "contract"
          logic: 1
          moved-unchanged: false
          references: []
        - path: "m.sql"
          companion: false
          effect: "additive"
          band: "review"
          surface: "schema"
          logic: 500
          moved-unchanged: false
          references: 
            - "api.yaml"
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: 
        - "H1"
        - "H2"
        - "H3"
        - "H4"
      effects: 
        - "additive"
        - "modify"
      top-band-share: 0.002
      """

  Scenario: Code that names modified code
    When I run "urn:urn-smith-tools:risk-scan:operation:homogeneity" with:
      """
      units:
        - path: "a.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references: []
        - path: "b.ts"
          companion: false
          effect: "modify"
          band: "review"
          surface: "code"
          logic: 10
          moved-unchanged: false
          references:
            - "a.ts"
      dilution-share: 0.5
      dilution-min-lines: 100
      """
    Then the output is "result":
      """
      failed: []
      effects:
        - "modify"
      """
