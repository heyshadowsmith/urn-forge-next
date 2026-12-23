Feature: atomicity
  The atomicity checks that a pull request fails, once each in their order, and none for a pull request that must split
  Keeps each pull request safe to merge and deploy on its own

  Scenario: A pull request that passes every check
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A pull request that must split skips the checks
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: true
      suite: "failed"
      body: "Depends-On: #4"
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A failing suite
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "failed"
      body: ""
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      - "builds-alone"
      """

  Scenario: An unknown suite
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "unknown"
      body: ""
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      - "builds-alone"
      """

  Scenario: A dependency on an open pull request
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: "Text\nDepends-On: #12\n"
      open-prs: 
        - 12
        - 13
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      - "no-hidden-dependencies"
      """

  Scenario: A dependency on a merged pull request
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: "Depends-On: #12"
      open-prs: 
        - 13
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A dependency when the open pull requests are unknown
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: "depends-on: 12"
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      - "no-hidden-dependencies"
      """

  Scenario: No dependency
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: "See #12"
      open-prs: 
        - 12
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A dependency line that is not at the start
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: "Note Depends-On: #12"
      open-prs: 
        - 12
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A destructive migration outside the contract phase
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "modify"
      schema-lines: 
        - "DROP TABLE a;"
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      - "safe-deploy-order"
      """

  Scenario: A destructive migration in the contract phase
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "remove"
        - "remove"
      schema-lines: 
        - "DROP TABLE a;"
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A contract phase of one removal
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "remove"
      schema-lines: 
        - "DROP TABLE a;"
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A dropped table that code still reads
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "remove"
      schema-lines: 
        - "DROP TABLE a;"
      dropped-used: true
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      - "safe-deploy-order"
      """

  Scenario: A migration that only adds
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "modify"
      schema-lines: 
        - "CREATE TABLE a (id int);"
      dropped-used: true
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: No file is not the contract phase
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: []
      schema-lines: 
        - "DELETE FROM a;"
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      - "safe-deploy-order"
      """

  Scenario: A rename is destructive
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "remove"
      schema-lines: 
        - "ALTER TABLE a RENAME TO b;"
      dropped-used: true
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      - "safe-deploy-order"
      """

  Scenario: A removed contract that code still uses
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: 
        - effect: "remove"
          consumed: true
      flips: []
      """
    Then the output is "result":
      """
      - "safe-consumers"
      """

  Scenario: A removed contract with no consumer
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: 
        - effect: "remove"
          consumed: false
      flips: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A modified contract that code uses
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: 
        - effect: "modify"
          consumed: true
      flips: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Two removed contracts with consumers fail once
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: 
        - effect: "remove"
          consumed: true
        - effect: "remove"
          consumed: true
      flips: []
      """
    Then the output is "result":
      """
      - "safe-consumers"
      """

  Scenario: A flag flip after its code is on main
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: 
        - on-main: true
          added-here: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A flag flip before its code is on main
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: 
        - on-main: false
          added-here: false
      """
    Then the output is "result":
      """
      - "flag-flips-last"
      """

  Scenario: A flag flip that adds its own code
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "modify"
      schema-lines: []
      dropped-used: false
      contracts: []
      flips: 
        - on-main: true
          added-here: true
      """
    Then the output is "result":
      """
      - "flag-flips-last"
      """

  Scenario: Every check in its order
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "failed"
      body: "Depends-On: #1"
      effects: 
        - "modify"
      schema-lines: 
        - "DROP TABLE a;"
      dropped-used: false
      contracts: 
        - effect: "remove"
          consumed: true
      flips: 
        - on-main: false
          added-here: true
        - on-main: false
          added-here: false
      """
    Then the output is "result":
      """
      - "builds-alone"
      - "no-hidden-dependencies"
      - "safe-deploy-order"
      - "safe-consumers"
      - "flag-flips-last"
      """

  Scenario: A destructive migration beside a change that is no removal
    When I run "urn:urn-smith-tools:risk-scan:operation:atomicity" with:
      """
      split: false
      suite: "passed"
      body: ""
      effects: 
        - "remove"
        - "modify"
      schema-lines: 
        - "DROP TABLE a;"
      dropped-used: false
      contracts: []
      flips: []
      """
    Then the output is "result":
      """
      - "safe-deploy-order"
      """
