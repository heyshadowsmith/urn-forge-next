Feature: is-blocked
  True when the branch is not prepared, has commits after it was prepared, or has no risk report or an invalid one, and when the base is not main and the stacks are not known, no open pull request has the base as its head, or that pull request is not the top of its open stack
  Stops a pull request that skipped its checks, or that could merge into a branch that is not main

  Scenario: A branch that is not prepared is blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      base: "main"
      stacks: []
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A branch with commits after it was prepared is blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc122"
      base: "main"
      stacks: []
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A head commit with no risk report is blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      base: "main"
      stacks: []
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A head commit with an invalid risk report is blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "invalid"
      base: "main"
      stacks: []
      """
    Then the output is "result":
      """
      true
      """

  Scenario: Stacks that GitHub did not give are blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "review"
      base: "claude/a"
      stacks: []
      stacks-error: "no network"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A base with no open pull request is blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "review"
      base: "claude/gone"
      stacks:
        - number: 48
          open: true
          pulls:
            - number: 46
              state: "open"
            - number: 47
              state: "closed"
        - number: 44
          open: true
          pulls:
            - number: 42
              state: "open"
            - number: 43
              state: "open"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A base below the top of its stack is blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "review"
      base: "claude/a"
      stacks:
        - number: 48
          open: true
          pulls:
            - number: 46
              state: "open"
            - number: 47
              state: "closed"
        - number: 44
          open: true
          pulls:
            - number: 42
              state: "open"
            - number: 43
              state: "open"
      base-pull: 46
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A prepared branch into main is not blocked, and its stacks do not matter
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "review"
      base: "main"
      stacks: []
      stacks-error: "no network"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An elevated risk is not blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "elevated"
      base: "main"
      stacks: []
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A base at the top of its stack is not blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "review"
      base: "claude/b"
      stacks:
        - number: 48
          open: true
          pulls:
            - number: 46
              state: "open"
            - number: 47
              state: "closed"
        - number: 44
          open: true
          pulls:
            - number: 42
              state: "open"
            - number: 43
              state: "open"
      base-pull: 43
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A base in no stack is not blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "review"
      base: "claude/c"
      stacks:
        - number: 48
          open: true
          pulls:
            - number: 46
              state: "open"
            - number: 47
              state: "closed"
        - number: 44
          open: true
          pulls:
            - number: 42
              state: "open"
            - number: 43
              state: "open"
      base-pull: 50
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A base in a closed stack is not blocked
    When I run "urn:urn-smith-tools:pr-prep:operation:is-blocked" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "review"
      base: "claude/a"
      stacks:
        - number: 48
          open: false
          pulls:
            - number: 46
              state: "open"
            - number: 47
              state: "closed"
      base-pull: 46
      """
    Then the output is "result":
      """
      false
      """
