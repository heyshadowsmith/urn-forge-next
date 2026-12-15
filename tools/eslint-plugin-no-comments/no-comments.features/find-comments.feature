Feature: find-comments
  The line and column, each counted from 1, and the start and end offsets of each comment of the source in its language, except a shebang, in the order of the source
  Finds every comment that the agent must remove, and never mistakes a string, a regular expression or a block scalar for one

  Scenario: No comment
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const a = 1;\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A line comment
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "// One.\nconst a = 1;\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 1, "start": 0, "end": 7}]
      """

  Scenario: A block comment after code
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const a = 1; /* Two. */\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 14, "start": 13, "end": 23}]
      """

  Scenario: A comment in a call before a comment at the end of its line
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "f(/* One. */ 1); // Two.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 3, "start": 2, "end": 12}, {"line": 1, "column": 18, "start": 17, "end": 24}]
      """

  Scenario: A doc comment
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "/**\n * Three.\n */\nexport const b = 2;\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 1, "start": 0, "end": 17}]
      """

  Scenario: A shebang
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "#!/usr/bin/env node\nconst a = 1;\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A string and a regular expression
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const s = '// not a comment';\nconst r = /\\/\\*x/;\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A YAML comment
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "# One.\na: 1\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 1, "start": 0, "end": 6}]
      """

  Scenario: Two YAML comments after values
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "a: 1 # Two.\nb: [1, 2] # Three.\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 6, "start": 5, "end": 11}, {"line": 2, "column": 11, "start": 22, "end": 30}]
      """

  Scenario: A YAML string and a block scalar
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "a: '# not a comment'\nb: |\n  # not a comment\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A language with no parser
    When I check a "urn:urn-smith-tools:no-comments:definition:source-text" with:
      """
      source: ""
      language: "go"
      """
    Then the value is refused by "urn:urn-forge:core:rule:enum"
