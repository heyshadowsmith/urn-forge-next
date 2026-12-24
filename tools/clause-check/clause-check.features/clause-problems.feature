Feature: clause-problems
  The places that name no clause or a clause that no contract has, and the entries of the list that must go.

  Scenario: Nothing to check
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites: []
      clauses: []
      short-names: []
      listed: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A refusal that names an operation of a contract passes
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "stop(\"urn:urn-smith-tools:pr-prep:operation:is-blocked\", text)"
          names: ["urn:urn-smith-tools:pr-prep:operation:is-blocked"]
      clauses: ["urn:urn-smith-tools:pr-prep:operation:is-blocked"]
      short-names: []
      listed: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A refusal that names no clause
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
      clauses: ["urn:urn-smith-tools:pr-prep:operation:is-blocked"]
      short-names: []
      listed: []
      """
    Then the output is "result":
      """
      - rule: "clause-named"
        path: "tools/a/cli.ts"
        line: 3
        message: "names no clause for the refusal process.exit(2). Name the rule or the operation of a contract that tells about it"
      """

  Scenario: A name that no contract has
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "stop(x)"
          names: ["urn:urn-smith-tools:pr-prep:operation:is-bloked"]
      clauses: ["urn:urn-smith-tools:pr-prep:operation:is-blocked"]
      short-names: []
      listed: []
      """
    Then the output is "result":
      """
      - rule: "clause-exists"
        path: "tools/a/cli.ts"
        line: 3
        message: "names urn:urn-smith-tools:pr-prep:operation:is-bloked, which no contract has. Correct the name, or add it to the contract"
      """

  Scenario: Each unknown name of one place gives a problem
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "stop(x)"
          names: ["one", "urn:urn-smith-tools:pr-prep:operation:is-blocked", "two"]
      clauses: ["urn:urn-smith-tools:pr-prep:operation:is-blocked"]
      short-names: []
      listed: []
      """
    Then the output is "result":
      """
      - rule: "clause-exists"
        path: "tools/a/cli.ts"
        line: 3
        message: "names one, which no contract has. Correct the name, or add it to the contract"
      - rule: "clause-exists"
        path: "tools/a/cli.ts"
        line: 3
        message: "names two, which no contract has. Correct the name, or add it to the contract"
      """

  Scenario: A short name of the contract of the same folder passes
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/sub/check.ts"
          line: 7
          code: "{ rule, message }"
          names: ["title-given"]
      clauses: []
      short-names:
        - folder: "tools/a"
          names: ["title-given"]
      listed: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A short name of the contract of another folder is unknown
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/ab/cli.ts"
          line: 7
          code: "{ rule, message }"
          names: ["title-given"]
      clauses: []
      short-names:
        - folder: "tools/a"
          names: ["title-given"]
      listed: []
      """
    Then the output is "result":
      """
      - rule: "clause-exists"
        path: "tools/ab/cli.ts"
        line: 7
        message: "names title-given, which no contract has. Correct the name, or add it to the contract"
      """

  Scenario: A short name that the contract of the folder does not have
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 7
          code: "{ rule, message }"
          names: ["title-givn"]
      clauses: []
      short-names:
        - folder: "tools/a"
          names: ["title-given"]
      listed: []
      """
    Then the output is "result":
      """
      - rule: "clause-exists"
        path: "tools/a/cli.ts"
        line: 7
        message: "names title-givn, which no contract has. Correct the name, or add it to the contract"
      """

  Scenario: A listed place without a clause passes
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
      clauses: []
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      listed-before:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The list can hold a place with a name that no contract has
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: ["urn:urn-smith-tools:pr-prep:operation:is-blocked", "gone"]
      clauses: ["urn:urn-smith-tools:pr-prep:operation:is-blocked"]
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The list covers the same code one time for each entry
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
        - path: "tools/a/cli.ts"
          line: 9
          code: "process.exit(2)"
          names: []
      clauses: []
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      - rule: "clause-named"
        path: "tools/a/cli.ts"
        line: 9
        message: "names no clause for the refusal process.exit(2). Name the rule or the operation of a contract that tells about it"
      """

  Scenario: The list covers only the file of its entry
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/b/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
      clauses: []
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      - rule: "clause-named"
        path: "tools/b/cli.ts"
        line: 3
        message: "names no clause for the refusal process.exit(2). Name the rule or the operation of a contract that tells about it"
      - rule: "list-current"
        path: "tools/a/cli.ts"
        message: "has a clause now for process.exit(2), or no longer has this code. Remove it from the list"
      """

  Scenario: An entry of the list whose place names a clause now
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "stop(x)"
          names: ["urn:urn-smith-tools:pr-prep:operation:is-blocked"]
      clauses: ["urn:urn-smith-tools:pr-prep:operation:is-blocked"]
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      listed-before:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      - rule: "list-current"
        path: "tools/a/cli.ts"
        message: "has a clause now for process.exit(2), or no longer has this code. Remove it from the list"
      """

  Scenario: An entry of the list whose clause a contract has now
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: ["urn:urn-smith-tools:pr-prep:operation:is-blocked"]
      clauses: ["urn:urn-smith-tools:pr-prep:operation:is-blocked"]
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      - rule: "list-current"
        path: "tools/a/cli.ts"
        message: "has a clause now for process.exit(2), or no longer has this code. Remove it from the list"
      """

  Scenario: An entry too many for the same code
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
      clauses: []
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      - rule: "list-current"
        path: "tools/a/cli.ts"
        message: "has a clause now for process.exit(2), or no longer has this code. Remove it from the list"
      """

  Scenario: A new entry of the list
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
        - path: "tools/a/cli.ts"
          line: 4
          code: "throw new Error(\"no\")"
          names: []
      clauses: []
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
        - path: "tools/a/cli.ts"
          code: "throw new Error(\"no\")"
      listed-before:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      - rule: "list-only-shrinks"
        path: "tools/a/cli.ts"
        message: "is new in the list: throw new Error(\"no\"). Remove it from the list, and name a clause in the code"
      """

  Scenario: A second entry for code that the base lists one time
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
        - path: "tools/b/cli.ts"
          line: 4
          code: "process.exit(2)"
          names: []
      clauses: []
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
        - path: "tools/b/cli.ts"
          code: "process.exit(2)"
      listed-before:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      - rule: "list-only-shrinks"
        path: "tools/b/cli.ts"
        message: "is new in the list: process.exit(2). Remove it from the list, and name a clause in the code"
      """

  Scenario: An entry can move to another file with its code
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/b/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
      clauses: []
      short-names: []
      listed:
        - path: "tools/b/cli.ts"
          code: "process.exit(2)"
      listed-before:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The list can get shorter
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
      clauses: []
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      listed-before:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
        - path: "tools/a/cli.ts"
          code: "throw new Error(\"no\")"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Without a list at the base, the list can start
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
      clauses: []
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: With an empty list at the base, the list cannot start
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "process.exit(2)"
          names: []
      clauses: []
      short-names: []
      listed:
        - path: "tools/a/cli.ts"
          code: "process.exit(2)"
      listed-before: []
      """
    Then the output is "result":
      """
      - rule: "list-only-shrinks"
        path: "tools/a/cli.ts"
        message: "is new in the list: process.exit(2). Remove it from the list, and name a clause in the code"
      """

  Scenario: Code of ninety characters is shown whole
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "throw new Error(\"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx\")"
          names: []
      clauses: []
      short-names: []
      listed: []
      """
    Then the output is "result":
      """
      - rule: "clause-named"
        path: "tools/a/cli.ts"
        line: 3
        message: "names no clause for the refusal throw new Error(\"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx\"). Name the rule or the operation of a contract that tells about it"
      """

  Scenario: Longer code is cut to ninety characters
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 3
          code: "throw new Error(\"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx\")"
          names: []
      clauses: []
      short-names: []
      listed: []
      """
    Then the output is "result":
      """
      - rule: "clause-named"
        path: "tools/a/cli.ts"
        line: 3
        message: "names no clause for the refusal throw new Error(\"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx…. Name the rule or the operation of a contract that tells about it"
      """

  Scenario: The problems come in the order of the rules
    When I run "urn:urn-smith-tools:clause-check:operation:clause-problems" with:
      """
      sites:
        - path: "tools/a/cli.ts"
          line: 1
          code: "process.exit(2)"
          names: []
        - path: "tools/b/cli.ts"
          line: 2
          code: "stop(x)"
          names: ["gone"]
      clauses: []
      short-names: []
      listed:
        - path: "tools/b/cli.ts"
          code: "throw new Error(\"no\")"
      listed-before: []
      """
    Then the output is "result":
      """
      - rule: "clause-exists"
        path: "tools/b/cli.ts"
        line: 2
        message: "names gone, which no contract has. Correct the name, or add it to the contract"
      - rule: "clause-named"
        path: "tools/a/cli.ts"
        line: 1
        message: "names no clause for the refusal process.exit(2). Name the rule or the operation of a contract that tells about it"
      - rule: "list-current"
        path: "tools/b/cli.ts"
        message: "has a clause now for throw new Error(\"no\"), or no longer has this code. Remove it from the list"
      - rule: "list-only-shrinks"
        path: "tools/b/cli.ts"
        message: "is new in the list: throw new Error(\"no\"). Remove it from the list, and name a clause in the code"
      """
