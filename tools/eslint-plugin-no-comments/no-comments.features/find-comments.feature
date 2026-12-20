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
    Then the value is refused by "urn:urn-smith:core:rule:one-of-choices"

  Scenario: Escaped quotes in strings
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const s = 'it\\'s // no';\nconst t = \"a \\\" /* no */\"; // Yes.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 2, "column": 28, "start": 52, "end": 59}]
      """

  Scenario: A division after a parenthesis and after a bracket
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const x = (a) / 2 + \"/*\"; // One.\nconst y = a[0] / 2 + \"/*\"; // Two.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 27, "start": 26, "end": 33}, {"line": 2, "column": 28, "start": 61, "end": 68}]
      """

  Scenario: A division after a name and after a string
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const x = a / 2 + \"/*\"; // One.\nconst y = '4' / 2 + \"/*\"; // Two.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 25, "start": 24, "end": 31}, {"line": 2, "column": 27, "start": 58, "end": 65}]
      """

  Scenario: A regular expression at the start of the source
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "/'/.test(s); // Yes.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 14, "start": 13, "end": 20}]
      """

  Scenario: A regular expression after the condition of an if
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "if (a) /'/.test(b); // Yes.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 21, "start": 20, "end": 27}]
      """

  Scenario: A regular expression after a keyword and after an operator
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const f = () => { return /'/; };\nconst g = typeof /'/ + !/'/.test(s); // Yes.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 2, "column": 38, "start": 70, "end": 77}]
      """

  Scenario: A division after a non-null assertion and after an increment
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const x = a! / 2 + \"/*\";\nconst y = b++ / 2 + \"/*\"; // Yes.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 2, "column": 27, "start": 51, "end": 58}]
      """

  Scenario: A regular expression with a slash in a class and an escaped slash
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const r = /[/'\"]/;\nconst s = /\\/'/; // Yes.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 2, "column": 18, "start": 36, "end": 43}]
      """

  Scenario: A template with a nested template and a comment inside a placeholder
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const t = `a ${`b ${c /* One. */} // no`} /* no */`; // Two.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 23, "start": 22, "end": 32}, {"line": 1, "column": 54, "start": 53, "end": 60}]
      """

  Scenario: A placeholder with an object literal
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const t = `${ { a: '`' }.a /* One. */ } // no`; // Two.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 28, "start": 27, "end": 37}, {"line": 1, "column": 49, "start": 48, "end": 55}]
      """

  Scenario: A template inside a block
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "if (a) { b = `x`; } // Yes.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 21, "start": 20, "end": 27}]
      """

  Scenario: An unclosed block comment
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const a = 1; /* Open.\nconst b = 2;\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 14, "start": 13, "end": 35}]
      """

  Scenario: Line ends with CRLF and a line separator
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "const a = 1;\r\n// One.\r\nconst b = 2; // Two.\u2028const c = 3;\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 2, "column": 1, "start": 14, "end": 21}, {"line": 3, "column": 14, "start": 36, "end": 43}]
      """

  Scenario: A comment after a blank first line
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "\n// One.\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 2, "column": 1, "start": 1, "end": 8}]
      """

  Scenario: A shebang before a comment
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "#!/usr/bin/env node\n// One.\nconst a = 1;\n"
      language: "typescript"
      """
    Then the output is "result":
      """
      [{"line": 2, "column": 1, "start": 20, "end": 27}]
      """

  Scenario: A YAML hash inside quotes
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "a: 'it''s # no' # One.\nb: \"x \\\" # no\" # Two.\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 17, "start": 16, "end": 22}, {"line": 2, "column": 16, "start": 38, "end": 44}]
      """

  Scenario: A YAML block scalar with a hash line
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "a: |\n  # no\n# Yes.\nb: >-\n  x\n\n  # no\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 3, "column": 1, "start": 12, "end": 18}]
      """

  Scenario: A YAML hash with no space before it
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "a: b#c # Yes.\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 8, "start": 7, "end": 13}]
      """

  Scenario: Quoted YAML keys at the start of lines
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "'a # no': 1\n'b # no': 2 # Yes.\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 2, "column": 13, "start": 24, "end": 30}]
      """

  Scenario: YAML block scalars in a sequence
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "- a: |\n  # One.\n- b c: |\n   # no\n  # Two.\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 2, "column": 3, "start": 9, "end": 15}, {"line": 5, "column": 3, "start": 35, "end": 41}]
      """

  Scenario: YAML block scalars after a key and in a nested sequence
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "a: |\n # no\nb:\n  - c: |\n    # Yes.\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 5, "column": 5, "start": 27, "end": 33}]
      """

  Scenario: A YAML block scalar in an indented sequence
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "  - |\n  # Yes.\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 2, "column": 3, "start": 8, "end": 14}]
      """

  Scenario: A YAML document that is only a block scalar
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "|\n# no\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: YAML quotes in a flow sequence and after a plain scalar
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "a: ['# no', 'b # no'] # One.\nc: d 'e # Two.'\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 23, "start": 22, "end": 28}, {"line": 2, "column": 9, "start": 37, "end": 44}]
      """

  Scenario: YAML line ends with CRLF
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "a: 1 # One.\r\nb: 2\r\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 6, "start": 5, "end": 11}]
      """

  Scenario: YAML comments in a flow collection, a directive and a document marker
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "%YAML 1.2 # One.\n--- # Two.\na: [1, # Three.\n  2] # Four.\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 11, "start": 10, "end": 16}, {"line": 2, "column": 5, "start": 21, "end": 27}, {"line": 3, "column": 8, "start": 35, "end": 43}, {"line": 4, "column": 6, "start": 49, "end": 56}]
      """

  Scenario: YAML comments after an anchor, an alias and a tag
    When I run "urn:urn-smith-tools:no-comments:operation:find-comments" with:
      """
      source: "a: &x 1 # One.\nb: *x # Two.\nc: !!str 2 # Three.\n"
      language: "yaml"
      """
    Then the output is "result":
      """
      [{"line": 1, "column": 9, "start": 8, "end": 14}, {"line": 2, "column": 7, "start": 21, "end": 27}, {"line": 3, "column": 12, "start": 39, "end": 47}]
      """
