Feature: glob-rule
  The negation of a pattern, and its glob, with no slash at the end, no slash at the start, and **/ before a pattern with no slash
  Reads a pattern as .gitignore does, rooted when it starts with a slash and matched at any depth when it has no slash

  Scenario: A pattern with a slash stays as it is
    When I run "urn:urn-smith-tools:risk-scan:operation:glob-rule" with:
      """
      pattern: "tools/**"
      """
    Then the output is "result":
      """
      negated: false
      glob: "tools/**"
      """

  Scenario: A negation
    When I run "urn:urn-smith-tools:risk-scan:operation:glob-rule" with:
      """
      pattern: "!**/*.test.ts"
      """
    Then the output is "result":
      """
      negated: true
      glob: "**/*.test.ts"
      """

  Scenario: A pattern with no slash matches at any depth
    When I run "urn:urn-smith-tools:risk-scan:operation:glob-rule" with:
      """
      pattern: "*.md"
      """
    Then the output is "result":
      """
      negated: false
      glob: "**/*.md"
      """

  Scenario: A negation with no slash matches at any depth
    When I run "urn:urn-smith-tools:risk-scan:operation:glob-rule" with:
      """
      pattern: "!*.md"
      """
    Then the output is "result":
      """
      negated: true
      glob: "**/*.md"
      """

  Scenario: A slash at the start roots the pattern
    When I run "urn:urn-smith-tools:risk-scan:operation:glob-rule" with:
      """
      pattern: "/risk-map.yml"
      """
    Then the output is "result":
      """
      negated: false
      glob: "risk-map.yml"
      """

  Scenario: A folder with a slash at the end matches at any depth
    When I run "urn:urn-smith-tools:risk-scan:operation:glob-rule" with:
      """
      pattern: ".vitepress/"
      """
    Then the output is "result":
      """
      negated: false
      glob: "**/.vitepress"
      """

  Scenario: A rooted folder with a slash at the end
    When I run "urn:urn-smith-tools:risk-scan:operation:glob-rule" with:
      """
      pattern: "/tools/"
      """
    Then the output is "result":
      """
      negated: false
      glob: "tools"
      """

  Scenario: A rooted path with a slash inside
    When I run "urn:urn-smith-tools:risk-scan:operation:glob-rule" with:
      """
      pattern: "/.claude/agents"
      """
    Then the output is "result":
      """
      negated: false
      glob: ".claude/agents"
      """

  Scenario: A negation that is rooted
    When I run "urn:urn-smith-tools:risk-scan:operation:glob-rule" with:
      """
      pattern: "!/products/urn-smith/fixtures/**"
      """
    Then the output is "result":
      """
      negated: true
      glob: "products/urn-smith/fixtures/**"
      """
