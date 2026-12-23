Feature: reversible-check
  False when a detector or a Reversible trailer marks the file irreversible, with a failure for Reversible yes on a file that a detector marks
  Finds each change that a deploy cannot undo

  Scenario: A plain code change
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "code"
      effect: "modify"
      destructive: []
      irreversible-path: false
      declared: []
      """
    Then the output is "result":
      """
      reversible: true
      failures: []
      """

  Scenario: A destructive schema change
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "schema"
      effect: "modify"
      destructive: 
        - "DROP TABLE a"
      irreversible-path: false
      declared: []
      """
    Then the output is "result":
      """
      reversible: false
      failures: []
      """

  Scenario: A schema change that only adds
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "schema"
      effect: "additive"
      destructive: []
      irreversible-path: false
      declared: []
      """
    Then the output is "result":
      """
      reversible: true
      failures: []
      """

  Scenario: Destructive lines outside a schema
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "code"
      effect: "modify"
      destructive: 
        - "DROP TABLE a"
      irreversible-path: false
      declared: []
      """
    Then the output is "result":
      """
      reversible: true
      failures: []
      """

  Scenario: A contract that is modified
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "contract"
      effect: "modify"
      destructive: []
      irreversible-path: false
      declared: []
      """
    Then the output is "result":
      """
      reversible: false
      failures: []
      """

  Scenario: A contract that is removed
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "contract"
      effect: "remove"
      destructive: []
      irreversible-path: false
      declared: []
      """
    Then the output is "result":
      """
      reversible: false
      failures: []
      """

  Scenario: A contract that is only added to
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "contract"
      effect: "additive"
      destructive: []
      irreversible-path: false
      declared: []
      """
    Then the output is "result":
      """
      reversible: true
      failures: []
      """

  Scenario: A path that the risk map marks irreversible
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "code"
      effect: "none"
      destructive: []
      irreversible-path: true
      declared: []
      """
    Then the output is "result":
      """
      reversible: false
      failures: []
      """

  Scenario: A trailer that says Reversible no
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "code"
      effect: "modify"
      destructive: []
      irreversible-path: false
      declared: 
        - "no"
      """
    Then the output is "result":
      """
      reversible: false
      failures: []
      """

  Scenario: A trailer that says Reversible yes on a plain change
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "code"
      effect: "modify"
      destructive: []
      irreversible-path: false
      declared: 
        - "yes"
      """
    Then the output is "result":
      """
      reversible: true
      failures: []
      """

  Scenario: Reversible yes on a destructive schema change
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "schema"
      effect: "modify"
      destructive: 
        - "DROP a"
      irreversible-path: false
      declared: 
        - "yes"
      """
    Then the output is "result":
      """
      reversible: false
      failures: 
        - check: "verify"
          rule: "reversible"
          message: "Reversible: yes on a change a detector marks irreversible"
      """

  Scenario: Reversible yes and no on a marked path
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "code"
      effect: "modify"
      destructive: []
      irreversible-path: true
      declared: 
        - "no"
        - "yes"
      """
    Then the output is "result":
      """
      reversible: false
      failures: 
        - check: "verify"
          rule: "reversible"
          message: "Reversible: yes on a change a detector marks irreversible"
      """

  Scenario: Code that is modified can be undone
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "code"
      effect: "modify"
      destructive: []
      irreversible-path: false
      declared:
        - "yes"
      """
    Then the output is "result":
      """
      reversible: true
      failures: []
      """

  Scenario: Code that is removed can be undone
    When I run "urn:urn-smith-tools:risk-scan:operation:reversible-check" with:
      """
      surface: "code"
      effect: "remove"
      destructive: []
      irreversible-path: false
      declared:
        - "yes"
      """
    Then the output is "result":
      """
      reversible: true
      failures: []
      """
