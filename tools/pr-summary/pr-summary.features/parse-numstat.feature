Feature: parse-numstat
  The path and the added and deleted lines of each file in numstat output, with 0 for a binary file
  Reads the size of each file of a commit

  Scenario: Each line gives a path and its counts
    When I run "urn:urn-smith-tools:pr-summary:operation:parse-numstat" with:
      """
      text: "3\t1\tsrc/a.ts\n0\t12\tREADME.md\n"
      """
    Then the output is "result":
      """
      - path: "src/a.ts"
        added: 3
        deleted: 1
      - path: "README.md"
        added: 0
        deleted: 12
      """

  Scenario: A binary file counts no lines
    When I run "urn:urn-smith-tools:pr-summary:operation:parse-numstat" with:
      """
      text: "-\t-\timg/logo.png\n"
      """
    Then the output is "result":
      """
      - path: "img/logo.png"
        added: 0
        deleted: 0
      """

  Scenario: No output gives no files
    When I run "urn:urn-smith-tools:pr-summary:operation:parse-numstat" with:
      """
      text: ""
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Blank lines are skipped
    When I run "urn:urn-smith-tools:pr-summary:operation:parse-numstat" with:
      """
      text: "\n1\t2\ta b.ts\n\n"
      """
    Then the output is "result":
      """
      - path: "a b.ts"
        added: 1
        deleted: 2
      """

  Scenario: Counts can be large
    When I run "urn:urn-smith-tools:pr-summary:operation:parse-numstat" with:
      """
      text: "12345\t0\tpackage-lock.json"
      """
    Then the output is "result":
      """
      - path: "package-lock.json"
        added: 12345
        deleted: 0
      """

  Scenario: A line whose counts are not numbers is skipped
    When I run "urn:urn-smith-tools:pr-summary:operation:parse-numstat" with:
      """
      text: "\t2\ta.ts\nx\t1\tb.ts\n1\t2\tc.ts"
      """
    Then the output is "result":
      """
      - path: "c.ts"
        added: 1
        deleted: 2
      """
