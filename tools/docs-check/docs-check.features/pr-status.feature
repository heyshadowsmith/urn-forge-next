Feature: pr-status
  The label docs:ok or docs:problems with its color, each other docs label as stale, and a status that fails only when the mode is enforce and there is a problem, and that counts the problems
  Applies the result of docs-check to the pull request, and to the exit code of its command

  Scenario: No problems pass
    When I run "urn:urn-smith-tools:docs-check:operation:pr-status" with:
      """
      mode: "enforce"
      problems: 0
      labels: []
      """
    Then the output is "result":
      """
      label: "docs:ok"
      color: "0e8a16"
      stale: []
      state: "success"
      description: "no problems"
      """

  Scenario: One problem fails when the mode is enforce
    When I run "urn:urn-smith-tools:docs-check:operation:pr-status" with:
      """
      mode: "enforce"
      problems: 1
      labels: []
      """
    Then the output is "result":
      """
      label: "docs:problems"
      color: "d93f0b"
      stale: []
      state: "failure"
      description: "1 problem"
      """

  Scenario: Problems are counted
    When I run "urn:urn-smith-tools:docs-check:operation:pr-status" with:
      """
      mode: "enforce"
      problems: 2
      labels: []
      """
    Then the output is "result":
      """
      label: "docs:problems"
      color: "d93f0b"
      stale: []
      state: "failure"
      description: "2 problems"
      """

  Scenario: Problems pass in shadow mode
    When I run "urn:urn-smith-tools:docs-check:operation:pr-status" with:
      """
      mode: "shadow"
      problems: 2
      labels: []
      """
    Then the output is "result":
      """
      label: "docs:problems"
      color: "d93f0b"
      stale: []
      state: "success"
      description: "shadow: 2 problems"
      """

  Scenario: No problems in shadow mode say so
    When I run "urn:urn-smith-tools:docs-check:operation:pr-status" with:
      """
      mode: "shadow"
      problems: 0
      labels: []
      """
    Then the output is "result":
      """
      label: "docs:ok"
      color: "0e8a16"
      stale: []
      state: "success"
      description: "shadow: no problems"
      """

  Scenario: Each other docs label is stale, and other labels stay
    When I run "urn:urn-smith-tools:docs-check:operation:pr-status" with:
      """
      mode: "enforce"
      problems: 0
      labels:
        - "docs:problems"
        - "docs:old"
        - "docs:ok"
        - "risk:auto"
      """
    Then the output is "result":
      """
      label: "docs:ok"
      color: "0e8a16"
      stale:
        - "docs:problems"
        - "docs:old"
      state: "success"
      description: "no problems"
      """
