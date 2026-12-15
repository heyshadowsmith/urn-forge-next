Feature: language-of
  yaml when the file name ends with .yml or .yaml, and typescript otherwise
  Picks the parser that reads the file the way its tools read it

  Scenario: A TypeScript file
    When I run "urn:urn-smith-tools:no-comments:operation:language-of" with:
      """
      file-name: "invoice.ts"
      """
    Then the output is "result":
      """
      "typescript"
      """

  Scenario: A config module
    When I run "urn:urn-smith-tools:no-comments:operation:language-of" with:
      """
      file-name: "eslint.config.mjs"
      """
    Then the output is "result":
      """
      "typescript"
      """

  Scenario: A workflow
    When I run "urn:urn-smith-tools:no-comments:operation:language-of" with:
      """
      file-name: ".github/workflows/ci.yml"
      """
    Then the output is "result":
      """
      "yaml"
      """

  Scenario: A contract
    When I run "urn:urn-smith-tools:no-comments:operation:language-of" with:
      """
      file-name: "invoice.contract.yaml"
      """
    Then the output is "result":
      """
      "yaml"
      """

  Scenario: A name with .yaml before its extension
    When I run "urn:urn-smith-tools:no-comments:operation:language-of" with:
      """
      file-name: "a.yaml.ts"
      """
    Then the output is "result":
      """
      "typescript"
      """
