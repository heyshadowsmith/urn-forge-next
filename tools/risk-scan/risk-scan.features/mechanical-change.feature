Feature: mechanical-change
  Yes for a modified or renamed file with a text in both versions, when the texts are the same, when a script has the same structure and none of its renames is a conflict, or when another file has the same structure
  Proves that a change has no effect on behavior, whatever its commit declares

  Scenario: A script with the same structure
    When I run "urn:urn-smith-tools:risk-scan:operation:mechanical-change" with:
      """
      status: "M"
      both-texts: true
      same-text: false
      script: true
      same-structure: true
      renames: []
      conflicts: []
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A script with another structure
    When I run "urn:urn-smith-tools:risk-scan:operation:mechanical-change" with:
      """
      status: "M"
      both-texts: true
      same-text: false
      script: true
      same-structure: false
      renames: []
      conflicts: []
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A renamed file with the same text
    When I run "urn:urn-smith-tools:risk-scan:operation:mechanical-change" with:
      """
      status: "R"
      both-texts: true
      same-text: true
      script: true
      same-structure: false
      renames: []
      conflicts: []
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A script that renames a name the same way in each file
    When I run "urn:urn-smith-tools:risk-scan:operation:mechanical-change" with:
      """
      status: "M"
      both-texts: true
      same-text: false
      script: true
      same-structure: true
      renames:
        - from: "a"
          to: "b"
      conflicts:
        - "c"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A script with a rename that is a conflict
    When I run "urn:urn-smith-tools:risk-scan:operation:mechanical-change" with:
      """
      status: "M"
      both-texts: true
      same-text: false
      script: true
      same-structure: true
      renames:
        - from: "a"
          to: "b"
        - from: "c"
          to: "d"
      conflicts:
        - "c"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A data file with the same structure
    When I run "urn:urn-smith-tools:risk-scan:operation:mechanical-change" with:
      """
      status: "M"
      both-texts: true
      same-text: false
      script: false
      same-structure: true
      renames:
        - from: "c"
          to: "d"
      conflicts:
        - "c"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A data file with another structure
    When I run "urn:urn-smith-tools:risk-scan:operation:mechanical-change" with:
      """
      status: "M"
      both-texts: true
      same-text: false
      script: false
      same-structure: false
      renames: []
      conflicts: []
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A new file
    When I run "urn:urn-smith-tools:risk-scan:operation:mechanical-change" with:
      """
      status: "A"
      both-texts: true
      same-text: true
      script: true
      same-structure: true
      renames: []
      conflicts: []
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A deleted file
    When I run "urn:urn-smith-tools:risk-scan:operation:mechanical-change" with:
      """
      status: "D"
      both-texts: true
      same-text: true
      script: true
      same-structure: true
      renames: []
      conflicts: []
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A file with a version that has no text
    When I run "urn:urn-smith-tools:risk-scan:operation:mechanical-change" with:
      """
      status: "M"
      both-texts: false
      same-text: true
      script: true
      same-structure: true
      renames: []
      conflicts: []
      """
    Then the output is "result":
      """
      false
      """
