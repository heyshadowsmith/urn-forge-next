Feature: checks-of-commit
  The package.json scripts that check-commits runs for a commit: lint:markdown, lint:prose and build:sites when each path ends with .md in any case, and otherwise test, lint, lint:markdown, lint:prose, build and build:sites
  Runs the test suite only for a commit that can change what the tests check

  Scenario: A commit with code runs every script
    When I run "urn:urn-smith-tools:pr-prep:operation:checks-of-commit" with:
      """
      paths: ["a.ts", "README.md"]
      """
    Then the output is "result":
      """
      ["test", "lint", "lint:markdown", "lint:prose", "build", "build:sites"]
      """

  Scenario: A commit with only Markdown runs the lint of Markdown and the build of the sites
    When I run "urn:urn-smith-tools:pr-prep:operation:checks-of-commit" with:
      """
      paths: ["README.md", "docs/Guide.MD"]
      """
    Then the output is "result":
      """
      ["lint:markdown", "lint:prose", "build:sites"]
      """

  Scenario: A commit with one file that is not Markdown runs every script
    When I run "urn:urn-smith-tools:pr-prep:operation:checks-of-commit" with:
      """
      paths: ["README.md", "package.json"]
      """
    Then the output is "result":
      """
      ["test", "lint", "lint:markdown", "lint:prose", "build", "build:sites"]
      """

  Scenario: A path that only holds md in its name is not Markdown
    When I run "urn:urn-smith-tools:pr-prep:operation:checks-of-commit" with:
      """
      paths: ["md/notes.txt"]
      """
    Then the output is "result":
      """
      ["test", "lint", "lint:markdown", "lint:prose", "build", "build:sites"]
      """
