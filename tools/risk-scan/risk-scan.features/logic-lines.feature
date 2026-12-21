Feature: logic-lines
  The added and deleted lines that hold code or text that is not a comment, minus the pairs that differ only in white space
  Scores a change by the logic that it adds or removes

  Scenario: A script with its code lines: blanks and reformatting do not count
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "x.ts"
      old-path: "x.ts"
      added:
        - number: 2
          text: ""
        - number: 3
          text: "const b=2;"
        - number: 4
          text: "const c = 3;"
      deleted:
        - number: 2
          text: "const b = 2;"
      added-code:
        - 1
        - 3
        - 4
      deleted-code:
        - 1
        - 2
      """
    Then the output is "result":
      """
      added:
        - number: 4
          text: "const c = 3;"
      deleted: []
      count: 1
      """

  Scenario: A line that is not a code line of a script does not count
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "x.ts"
      old-path: "x.ts"
      added:
        - number: 1
          text: "// note"
        - number: 2
          text: "x();"
      deleted: []
      added-code:
        - 2
      deleted-code: []
      """
    Then the output is "result":
      """
      added:
        - number: 2
          text: "x();"
      deleted: []
      count: 1
      """

  Scenario: A hash comment in Python
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "a.py"
      old-path: "a.py"
      added:
        - number: 1
          text: "# note"
        - number: 2
          text: "x = 1"
      deleted: []
      """
    Then the output is "result":
      """
      added:
        - number: 2
          text: "x = 1"
      deleted: []
      count: 1
      """

  Scenario: Hash comments in each such file
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "deploy/Dockerfile"
      old-path: "deploy/Dockerfile"
      added:
        - number: 1
          text: "  # base"
        - number: 2
          text: "FROM node"
      deleted:
        - number: 1
          text: "#x"
      """
    Then the output is "result":
      """
      added:
        - number: 2
          text: "FROM node"
      deleted: []
      count: 1
      """

  Scenario: A semicolon comment only in an ini file
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "a.ini"
      old-path: "a.ini"
      added:
        - number: 1
          text: "; note"
        - number: 2
          text: "# note"
        - number: 3
          text: "x=1"
      deleted: []
      """
    Then the output is "result":
      """
      added:
        - number: 3
          text: "x=1"
      deleted: []
      count: 1
      """

  Scenario: A semicolon line in a YAML file counts
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "a.yml"
      old-path: "a.yml"
      added:
        - number: 1
          text: "; not a comment"
        - number: 2
          text: "# note"
      deleted: []
      """
    Then the output is "result":
      """
      added:
        - number: 1
          text: "; not a comment"
      deleted: []
      count: 1
      """

  Scenario: A dash comment in SQL
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "m.sql"
      old-path: "m.sql"
      added:
        - number: 1
          text: "-- note"
        - number: 2
          text: "DROP TABLE a;"
      deleted: []
      """
    Then the output is "result":
      """
      added:
        - number: 2
          text: "DROP TABLE a;"
      deleted: []
      count: 1
      """

  Scenario: A markup comment on its own line
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "a.md"
      old-path: "a.md"
      added:
        - number: 1
          text: "<!-- note -->"
        - number: 2
          text: "<!-- open"
        - number: 3
          text: "Text"
      deleted: []
      """
    Then the output is "result":
      """
      added:
        - number: 2
          text: "<!-- open"
        - number: 3
          text: "Text"
      deleted: []
      count: 2
      """

  Scenario: A file with no comment rule keeps each line that is not blank
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "a.json"
      old-path: "a.json"
      added:
        - number: 1
          text: "# x"
        - number: 2
          text: "   "
        - number: 3
          text: "<!-- c -->"
      deleted: []
      """
    Then the output is "result":
      """
      added:
        - number: 1
          text: "# x"
        - number: 3
          text: "<!-- c -->"
      deleted: []
      count: 2
      """

  Scenario: Each copy of a moved line pairs once
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "a.txt"
      old-path: "a.txt"
      added:
        - number: 1
          text: "x"
        - number: 2
          text: "x"
        - number: 3
          text: "x"
      deleted:
        - number: 7
          text: "x"
        - number: 8
          text: "x"
      """
    Then the output is "result":
      """
      added:
        - number: 3
          text: "x"
      deleted: []
      count: 1
      """

  Scenario: A moved line counts once for each copy that has no pair
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "a.txt"
      old-path: "a.txt"
      added:
        - number: 1
          text: "x"
        - number: 2
          text: "x"
        - number: 3
          text: "y"
      deleted:
        - number: 5
          text: "x"
        - number: 6
          text: "z"
      """
    Then the output is "result":
      """
      added:
        - number: 2
          text: "x"
        - number: 3
          text: "y"
      deleted:
        - number: 6
          text: "z"
      count: 3
      """

  Scenario: The deleted lines use the old path
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "b.txt"
      old-path: "a.py"
      added: []
      deleted:
        - number: 1
          text: "# kept"
        - number: 2
          text: "x"
      """
    Then the output is "result":
      """
      added: []
      deleted:
        - number: 2
          text: "x"
      count: 1
      """

  Scenario: A deleted script line that is not code does not count
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: "x.ts"
      old-path: "x.ts"
      added: []
      deleted:
        - number: 1
          text: "/* c */"
        - number: 2
          text: "y();"
      added-code: []
      deleted-code:
        - 2
      """
    Then the output is "result":
      """
      added: []
      deleted:
        - number: 2
          text: "y();"
      count: 1
      """

  Scenario: A gitignore file uses hash comments
    When I run "urn:urn-smith-tools:risk-scan:operation:logic-lines" with:
      """
      path: ".gitignore"
      old-path: ".gitignore"
      added:
        - number: 1
          text: "# note"
        - number: 2
          text: "dist"
      deleted: []
      """
    Then the output is "result":
      """
      added:
        - number: 2
          text: "dist"
      deleted: []
      count: 1
      """
