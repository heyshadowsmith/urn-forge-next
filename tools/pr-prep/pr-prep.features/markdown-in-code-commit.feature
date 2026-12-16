Feature: markdown-in-code-commit
  No paths for a docs or instruction commit, and otherwise the paths that end with .md in any case, in their order
  Finds the Markdown that belongs in its own commit

  Scenario: A feat commit with a README
    When I run "urn:urn-smith-tools:pr-prep:operation:markdown-in-code-commit" with:
      """
      subject: "feat: add a rule"
      paths: ["a.ts", "README.md"]
      """
    Then the output is "result":
      """
      ["README.md"]
      """

  Scenario: Markdown in any case, in its order
    When I run "urn:urn-smith-tools:pr-prep:operation:markdown-in-code-commit" with:
      """
      subject: "feat: add a rule"
      paths: ["a.ts", "docs/Guide.MD", "b.md"]
      """
    Then the output is "result":
      """
      ["docs/Guide.MD", "b.md"]
      """

  Scenario: A feat commit with no Markdown
    When I run "urn:urn-smith-tools:pr-prep:operation:markdown-in-code-commit" with:
      """
      subject: "feat: add a rule"
      paths: ["a.ts"]
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A docs commit
    When I run "urn:urn-smith-tools:pr-prep:operation:markdown-in-code-commit" with:
      """
      subject: "docs: explain"
      paths: ["README.md"]
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A docs commit with a scope and a !
    When I run "urn:urn-smith-tools:pr-prep:operation:markdown-in-code-commit" with:
      """
      subject: "docs(x)!: explain"
      paths: ["README.md"]
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An instruction commit
    When I run "urn:urn-smith-tools:pr-prep:operation:markdown-in-code-commit" with:
      """
      subject: "instruction: steer"
      paths: ["AGENTS.md"]
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A subject with no type
    When I run "urn:urn-smith-tools:pr-prep:operation:markdown-in-code-commit" with:
      """
      subject: "Merge pull request #1"
      paths: ["README.md"]
      """
    Then the output is "result":
      """
      ["README.md"]
      """
