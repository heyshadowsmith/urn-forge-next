Feature: open-pull-request
  Allows the pull request, or refuses it with the first reason, in the order of is-blocked, and what to do
  Gives the gate one answer, and tells the agent how to go on

  Scenario: A branch that is not prepared is refused
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      base: "main"
      stacks: []
      """
    Then the output is "refused":
      """
      "Branch claude/x has not been prepared. Run the pr-prep skill, then create the pull request."
      """

  Scenario: A branch with commits after it was prepared is refused
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc122"
      base: "main"
      stacks: []
      """
    Then the output is "refused":
      """
      "Branch claude/x has commits after it was prepared. Run the pr-prep skill again, then create the pull request."
      """

  Scenario: A head commit with no risk report is refused
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      base: "main"
      stacks: []
      """
    Then the output is "refused":
      """
      "Branch claude/x has no risk report for abc123. Run node tools/pr-prep/risk-scan.ts <base> claude/x, then create the pull request."
      """

  Scenario: A head commit with an invalid risk report is refused
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "invalid"
      base: "main"
      stacks: []
      """
    Then the output is "refused":
      """
      "The risk report of claude/x is invalid. Fix the trailers, run the risk scan again, then create the pull request."
      """

  Scenario: Stacks that GitHub did not give are refused
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "review"
      base: "claude/a"
      stacks: []
      stacks-error: "no network"
      """
    Then the output is "refused":
      """
      "The PR gate could not read the stacks of the repository, so it cannot tell if a pull request on claude/a can join a stack: no network"
      """

  Scenario: A base with no open pull request is refused
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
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
    Then the output is "refused":
      """
      "No open pull request has the branch claude/gone as its head. Point the new pull request at main, or at the branch of an open pull request."
      """

  Scenario: A base below the top of its stack is refused
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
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
    Then the output is "refused":
      """
      "Pull request #46 is not the top of stack #48: its top is #47, which is closed. GitHub cannot add a pull request on #46 to that stack, so it could merge into claude/a in place of main. Ask the human to take #47 out of the stack on GitHub, then create the pull request."
      """

  Scenario: A prepared branch into main is allowed, and its stacks do not matter
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "review"
      base: "main"
      stacks: []
      stacks-error: "no network"
      """
    Then the output is "allowed"

  Scenario: An elevated risk is allowed
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "elevated"
      base: "main"
      stacks: []
      """
    Then the output is "allowed"

  Scenario: A base at the top of its stack is allowed
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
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
    Then the output is "allowed"

  Scenario: A base in no stack is allowed
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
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
    Then the output is "allowed"

  Scenario: A base in a closed stack is allowed
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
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
    Then the output is "allowed"

  Scenario: The first pull request of a repository as a base with no stack is allowed
    When I run "urn:urn-smith-tools:pr-prep:operation:open-pull-request" with:
      """
      branch: "claude/x"
      head-commit: "abc123"
      prepared-commit: "abc123"
      verdict: "review"
      base: "claude/a"
      stacks: []
      base-pull: 1
      """
    Then the output is "allowed"
