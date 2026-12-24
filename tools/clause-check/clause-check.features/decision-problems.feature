Feature: decision-problems
  The scripts with a new decision, and the lines of the list and the reviewed decisions that must change.

  Scenario: Nothing to check
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts: []
      allowed: []
      reviewed: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A script with no decision needs no line in the list
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions: []
      allowed: []
      reviewed: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A script with as many decisions as the list allows
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
            - line: 5
              code: "a && b"
      allowed:
        - path: "tools/a/cli.ts"
          count: 2
      reviewed: []
      sum-before: 2
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A new script with a decision
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
      allowed: []
      reviewed: []
      sum-before: 0
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        line: 3
        message: "has 1 decisions, and the list allows 0. Move the logic into an operation of a contract. New here: line 3, left === 0"
      """

  Scenario: A new decision in a listed script is shown with its line
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
            - line: 5
              code: "a && b"
          before: ["left === 0"]
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
      reviewed: []
      sum-before: 1
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        line: 5
        message: "has 2 decisions, and the list allows 1. Move the logic into an operation of a contract. New here: line 5, a && b"
      """

  Scenario: Each new decision of a script is shown
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
            - line: 5
              code: "a && b"
            - line: 9
              code: "names.filter(isTool)"
          before: ["a && b"]
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
      reviewed: []
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        line: 3
        message: "has 3 decisions, and the list allows 1. Move the logic into an operation of a contract. New here: line 3, left === 0; line 9, names.filter(isTool)"
      """

  Scenario: The same decision a second time is new
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
            - line: 7
              code: "left === 0"
          before: ["left === 0"]
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
      reviewed: []
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        line: 7
        message: "has 2 decisions, and the list allows 1. Move the logic into an operation of a contract. New here: line 7, left === 0"
      """

  Scenario: Too many decisions with none that is new
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
            - line: 5
              code: "a && b"
          before: ["a && b", "left === 0"]
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
      reviewed: []
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        message: "has 2 decisions, and the list allows 1. Move the logic into an operation of a contract"
      """

  Scenario: A long decision is cut
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 2
              code: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
      allowed: []
      reviewed: []
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        line: 2
        message: "has 1 decisions, and the list allows 0. Move the logic into an operation of a contract. New here: line 2, aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa…"
      """

  Scenario: Five new decisions are all shown
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 1
              code: "c1"
            - line: 2
              code: "c2"
            - line: 3
              code: "c3"
            - line: 4
              code: "c4"
            - line: 5
              code: "c5"
      allowed: []
      reviewed: []
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        line: 1
        message: "has 5 decisions, and the list allows 0. Move the logic into an operation of a contract. New here: line 1, c1; line 2, c2; line 3, c3; line 4, c4; line 5, c5"
      """

  Scenario: Only the first five new decisions are shown
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 1
              code: "c1"
            - line: 2
              code: "c2"
            - line: 3
              code: "c3"
            - line: 4
              code: "c4"
            - line: 5
              code: "c5"
            - line: 6
              code: "c6"
            - line: 7
              code: "c7"
      allowed: []
      reviewed: []
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        line: 1
        message: "has 7 decisions, and the list allows 0. Move the logic into an operation of a contract. New here: line 1, c1; line 2, c2; line 3, c3; line 4, c4; line 5, c5; and 2 more"
      """

  Scenario: The list allows more than the script has
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
      allowed:
        - path: "tools/a/cli.ts"
          count: 3
      reviewed: []
      """
    Then the output is "result":
      """
      - rule: "decisions-current"
        path: "tools/a/cli.ts"
        message: "has 1 decisions now, and the list allows 3. Write 1 in the list"
      """

  Scenario: A script of the list has no decision now
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions: []
      allowed:
        - path: "tools/a/cli.ts"
          count: 3
      reviewed: []
      """
    Then the output is "result":
      """
      - rule: "decisions-current"
        path: "tools/a/cli.ts"
        message: "has 0 decisions now, and the list allows 3. Remove its line from the list"
      """

  Scenario: A script of the list is gone
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/b/cli.ts"
          decisions: []
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
      reviewed: []
      """
    Then the output is "result":
      """
      - rule: "decisions-current"
        path: "tools/a/cli.ts"
        message: "has 0 decisions now, and the list allows 1. Remove its line from the list"
      """

  Scenario: A decision can move to another script when the sum stays the same
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
        - path: "tools/b/cli.ts"
          decisions:
            - line: 5
              code: "a && b"
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
        - path: "tools/b/cli.ts"
          count: 1
      reviewed: []
      sum-before: 2
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The sum of the list can get lower
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
      reviewed: []
      sum-before: 4
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The sum of the list cannot grow
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
        - path: "tools/b/cli.ts"
          decisions:
            - line: 5
              code: "a && b"
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
        - path: "tools/b/cli.ts"
          count: 1
      reviewed: []
      sum-before: 1
      """
    Then the output is "result":
      """
      - rule: "decisions-only-shrink"
        path: "tools/clause-check/decisions.yaml"
        message: "allows 2 decisions, and the base allows 1. Move the logic into an operation of a contract, and lower the list"
      """

  Scenario: Without a list at the base, the list can start
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
      reviewed: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A reviewed decision does not count
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
            - line: 5
              code: "a && b"
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
      reviewed:
        - path: "tools/a/cli.ts"
          code: "a && b"
          reason: "The command reads its own flag"
      sum-before: 1
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A reviewed decision counts for one place only
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 5
              code: "a && b"
            - line: 8
              code: "a && b"
      allowed: []
      reviewed:
        - path: "tools/a/cli.ts"
          code: "a && b"
          reason: "The command reads its own flag"
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        line: 8
        message: "has 1 decisions, and the list allows 0. Move the logic into an operation of a contract. New here: line 8, a && b"
      """

  Scenario: A reviewed decision counts only in its own file
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 5
              code: "a && b"
        - path: "tools/b/cli.ts"
          decisions: []
      allowed: []
      reviewed:
        - path: "tools/b/cli.ts"
          code: "a && b"
          reason: "The command reads its own flag"
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        line: 5
        message: "has 1 decisions, and the list allows 0. Move the logic into an operation of a contract. New here: line 5, a && b"
      - rule: "review-current"
        path: "tools/b/cli.ts"
        message: "no longer has the reviewed decision a && b. Remove it from the reviewed decisions"
      """

  Scenario: A reviewed decision that is gone
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
      allowed:
        - path: "tools/a/cli.ts"
          count: 1
      reviewed:
        - path: "tools/a/cli.ts"
          code: "a && b"
          reason: "The command reads its own flag"
      """
    Then the output is "result":
      """
      - rule: "review-current"
        path: "tools/a/cli.ts"
        message: "no longer has the reviewed decision a && b. Remove it from the reviewed decisions"
      """

  Scenario: The problems come in the order of the rules
    When I run "urn:urn-smith-tools:clause-check:operation:decision-problems" with:
      """
      scripts:
        - path: "tools/a/cli.ts"
          decisions:
            - line: 3
              code: "left === 0"
        - path: "tools/b/cli.ts"
          decisions: []
      allowed:
        - path: "tools/b/cli.ts"
          count: 2
      reviewed:
        - path: "tools/b/cli.ts"
          code: "a && b"
          reason: "The command reads its own flag"
      sum-before: 1
      """
    Then the output is "result":
      """
      - rule: "decision-in-contract"
        path: "tools/a/cli.ts"
        line: 3
        message: "has 1 decisions, and the list allows 0. Move the logic into an operation of a contract. New here: line 3, left === 0"
      - rule: "decisions-current"
        path: "tools/b/cli.ts"
        message: "has 0 decisions now, and the list allows 2. Remove its line from the list"
      - rule: "decisions-only-shrink"
        path: "tools/clause-check/decisions.yaml"
        message: "allows 2 decisions, and the base allows 1. Move the logic into an operation of a contract, and lower the list"
      - rule: "review-current"
        path: "tools/b/cli.ts"
        message: "no longer has the reviewed decision a && b. Remove it from the reviewed decisions"
      """
