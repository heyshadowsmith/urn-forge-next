Feature: lint
  Skips a generated file, flags a file with comments with each comment, and passes a file with none
  Gives every file exactly one verdict, and points each failure at its comments

  Scenario: A file with a comment
    When I run "urn:urn-smith-tools:no-comments:operation:lint" with:
      """
      file-name: "a.ts"
      source: "// One.\nconst a = 1;\n"
      """
    Then the output is "flagged":
      """
      [{"line": 1, "column": 1, "start": 0, "end": 7}]
      """

  Scenario: A generated file with a comment
    When I run "urn:urn-smith-tools:no-comments:operation:lint" with:
      """
      file-name: "a.generated.ts"
      source: "// One.\nconst a = 1;\n"
      """
    Then the output is "skipped"

  Scenario: A file with no comment
    When I run "urn:urn-smith-tools:no-comments:operation:lint" with:
      """
      file-name: "a.ts"
      source: "const a = 1;\n"
      """
    Then the output is "clean"
