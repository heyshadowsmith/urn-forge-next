Feature: agents-imports
  The lines of a top file that are not imports of files that exist, and a missing import of the root README
  Keeps AGENTS.md a list of the READMEs that agents load

  Scenario: Imports of files that exist pass
    When I run "urn:urn-smith-tools:docs-check:operation:agents-imports" with:
      """
      path: "AGENTS.md"
      text: "@README.md\n@tools/README.md\n"
      files: 
        - "README.md"
        - "tools/README.md"
        - "AGENTS.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A line that is not an import fails
    When I run "urn:urn-smith-tools:docs-check:operation:agents-imports" with:
      """
      path: "AGENTS.md"
      text: "@README.md\nRead the README.\n"
      files: 
        - "README.md"
        - "tools/README.md"
        - "AGENTS.md"
      """
    Then the output is "result":
      """
      - rule: "agents-imports-only"
        path: "AGENTS.md"
        line: 2
        message: "AGENTS.md holds only @path import lines"
      """

  Scenario: An import of a missing file fails
    When I run "urn:urn-smith-tools:docs-check:operation:agents-imports" with:
      """
      path: "AGENTS.md"
      text: "@README.md\n@missing.md\n"
      files: 
        - "README.md"
        - "tools/README.md"
        - "AGENTS.md"
      """
    Then the output is "result":
      """
      - rule: "agents-imports-only"
        path: "AGENTS.md"
        line: 2
        message: "`missing.md` does not exist"
      """

  Scenario: Blank lines are skipped
    When I run "urn:urn-smith-tools:docs-check:operation:agents-imports" with:
      """
      path: "AGENTS.md"
      text: "\n@README.md\n   \n"
      files: 
        - "README.md"
        - "tools/README.md"
        - "AGENTS.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Spaces around an import are fine
    When I run "urn:urn-smith-tools:docs-check:operation:agents-imports" with:
      """
      path: "AGENTS.md"
      text: "  @README.md  \n"
      files: 
        - "README.md"
        - "tools/README.md"
        - "AGENTS.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An import with a space in it is not an import
    When I run "urn:urn-smith-tools:docs-check:operation:agents-imports" with:
      """
      path: "AGENTS.md"
      text: "@README.md\n@a b.md\n"
      files: 
        - "README.md"
        - "tools/README.md"
        - "AGENTS.md"
      """
    Then the output is "result":
      """
      - rule: "agents-imports-only"
        path: "AGENTS.md"
        line: 2
        message: "AGENTS.md holds only @path import lines"
      """

  Scenario: A missing root README import fails
    When I run "urn:urn-smith-tools:docs-check:operation:agents-imports" with:
      """
      path: "AGENTS.md"
      text: "@tools/README.md\n"
      files: 
        - "README.md"
        - "tools/README.md"
        - "AGENTS.md"
      """
    Then the output is "result":
      """
      - rule: "agents-imports-only"
        path: "AGENTS.md"
        message: "AGENTS.md must import the root README.md"
      """

  Scenario: No root README asks for no import
    When I run "urn:urn-smith-tools:docs-check:operation:agents-imports" with:
      """
      path: "AGENTS.md"
      text: "@tools/README.md\n"
      files: 
        - "tools/README.md"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A bare at sign is not an import
    When I run "urn:urn-smith-tools:docs-check:operation:agents-imports" with:
      """
      path: "AGENTS.md"
      text: "@\n@README.md\n"
      files: 
        - "README.md"
        - "tools/README.md"
        - "AGENTS.md"
      """
    Then the output is "result":
      """
      - rule: "agents-imports-only"
        path: "AGENTS.md"
        line: 1
        message: "AGENTS.md holds only @path import lines"
      """
