Feature: import-step
  Adds each file of the head that a line of the form @path in the texts names, relative to the folder of its file, to the files found
  Treats each file that an instruction file imports as an instruction too

  Scenario: A file that AGENTS.md imports
    When I run "urn:urn-smith-tools:risk-scan:operation:import-step" with:
      """
      existing:
        - "AGENTS.md"
        - "docs/rules.md"
        - "docs/other.md"
        - "a/b/c.md"
        - "docs/x.md"
      found:
        - "AGENTS.md"
      texts:
        - path: "AGENTS.md"
          text: "# Rules\n@docs/rules.md\n"
      """
    Then the output is "result":
      """
      found:
        - "AGENTS.md"
        - "docs/rules.md"
      fresh:
        - "docs/rules.md"
      """

  Scenario: A path relative to the folder of the file
    When I run "urn:urn-smith-tools:risk-scan:operation:import-step" with:
      """
      existing:
        - "AGENTS.md"
        - "docs/rules.md"
        - "docs/other.md"
        - "a/b/c.md"
        - "docs/x.md"
      found:
        - "AGENTS.md"
        - "docs/rules.md"
      texts:
        - path: "docs/rules.md"
          text: "@../a/b/c.md\n@./x.md\n"
      """
    Then the output is "result":
      """
      found:
        - "AGENTS.md"
        - "a/b/c.md"
        - "docs/rules.md"
        - "docs/x.md"
      fresh:
        - "a/b/c.md"
        - "docs/x.md"
      """

  Scenario: Spaces around an import line
    When I run "urn:urn-smith-tools:risk-scan:operation:import-step" with:
      """
      existing:
        - "AGENTS.md"
        - "docs/rules.md"
        - "docs/other.md"
        - "a/b/c.md"
        - "docs/x.md"
      found:
        - "AGENTS.md"
      texts:
        - path: "AGENTS.md"
          text: "  @docs/other.md  \n"
      """
    Then the output is "result":
      """
      found:
        - "AGENTS.md"
        - "docs/other.md"
      fresh:
        - "docs/other.md"
      """

  Scenario: A file that the head does not have
    When I run "urn:urn-smith-tools:risk-scan:operation:import-step" with:
      """
      existing:
        - "AGENTS.md"
        - "docs/rules.md"
        - "docs/other.md"
        - "a/b/c.md"
        - "docs/x.md"
      found:
        - "AGENTS.md"
      texts:
        - path: "AGENTS.md"
          text: "@docs/gone.md\n"
      """
    Then the output is "result":
      """
      found:
        - "AGENTS.md"
      fresh: []
      """

  Scenario: A file found before is not fresh
    When I run "urn:urn-smith-tools:risk-scan:operation:import-step" with:
      """
      existing:
        - "AGENTS.md"
        - "docs/rules.md"
        - "docs/other.md"
        - "a/b/c.md"
        - "docs/x.md"
      found:
        - "AGENTS.md"
        - "docs/rules.md"
      texts:
        - path: "AGENTS.md"
          text: "@docs/rules.md\n"
      """
    Then the output is "result":
      """
      found:
        - "AGENTS.md"
        - "docs/rules.md"
      fresh: []
      """

  Scenario: A line with a space inside is no import
    When I run "urn:urn-smith-tools:risk-scan:operation:import-step" with:
      """
      existing:
        - "AGENTS.md"
        - "docs/rules.md"
        - "docs/other.md"
        - "a/b/c.md"
        - "docs/x.md"
      found:
        - "AGENTS.md"
      texts:
        - path: "AGENTS.md"
          text: "@docs/rules.md and more\n@ docs/x.md\n"
      """
    Then the output is "result":
      """
      found:
        - "AGENTS.md"
      fresh: []
      """

  Scenario: An @ in the middle of a line is no import
    When I run "urn:urn-smith-tools:risk-scan:operation:import-step" with:
      """
      existing:
        - "AGENTS.md"
        - "docs/rules.md"
        - "docs/other.md"
        - "a/b/c.md"
        - "docs/x.md"
      found:
        - "AGENTS.md"
      texts:
        - path: "AGENTS.md"
          text: "see @docs/rules.md\n"
      """
    Then the output is "result":
      """
      found:
        - "AGENTS.md"
      fresh: []
      """

  Scenario: Two texts, and a target that both name
    When I run "urn:urn-smith-tools:risk-scan:operation:import-step" with:
      """
      existing:
        - "AGENTS.md"
        - "docs/rules.md"
        - "docs/other.md"
        - "a/b/c.md"
        - "docs/x.md"
      found:
        - "docs/x.md"
        - "AGENTS.md"
      texts:
        - path: "AGENTS.md"
          text: "@docs/rules.md\n"
        - path: "docs/x.md"
          text: "@rules.md\n@other.md\n"
      """
    Then the output is "result":
      """
      found:
        - "AGENTS.md"
        - "docs/other.md"
        - "docs/rules.md"
        - "docs/x.md"
      fresh:
        - "docs/other.md"
        - "docs/rules.md"
      """

  Scenario: A path above the root is not a file of the head
    When I run "urn:urn-smith-tools:risk-scan:operation:import-step" with:
      """
      existing:
        - "AGENTS.md"
        - "docs/rules.md"
        - "docs/other.md"
        - "a/b/c.md"
        - "docs/x.md"
      found:
        - "docs/x.md"
      texts:
        - path: "docs/x.md"
          text: "@../../AGENTS.md\n@../../../a/b/c.md\n"
      """
    Then the output is "result":
      """
      found:
        - "docs/x.md"
      fresh: []
      """

  Scenario: No text
    When I run "urn:urn-smith-tools:risk-scan:operation:import-step" with:
      """
      existing:
        - "AGENTS.md"
        - "docs/rules.md"
        - "docs/other.md"
        - "a/b/c.md"
        - "docs/x.md"
      found:
        - "docs/x.md"
      texts: []
      """
    Then the output is "result":
      """
      found:
        - "docs/x.md"
      fresh: []
      """
