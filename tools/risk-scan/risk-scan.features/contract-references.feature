Feature: contract-references
  The contract files that the text of a file imports, by a relative or a bare specifier, with or without its extension
  Finds which files use a contract

  Scenario: A file with no text uses no contract
    When I run "urn:urn-smith-tools:risk-scan:operation:contract-references" with:
      """
      from: "src/a.ts"
      targets: 
        - "src/api.contract.yaml"
        - "src/api.generated.ts"
        - "other/b.contract.yaml"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A relative import with its extension
    When I run "urn:urn-smith-tools:risk-scan:operation:contract-references" with:
      """
      text: "import x from \"./api.generated.ts\";"
      from: "src/a.ts"
      targets: 
        - "src/api.contract.yaml"
        - "src/api.generated.ts"
        - "other/b.contract.yaml"
      """
    Then the output is "result":
      """
      - "src/api.generated.ts"
      """

  Scenario: A relative import with no extension
    When I run "urn:urn-smith-tools:risk-scan:operation:contract-references" with:
      """
      text: "import x from './api.generated';"
      from: "src/a.ts"
      targets: 
        - "src/api.contract.yaml"
        - "src/api.generated.ts"
        - "other/b.contract.yaml"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A relative import from another folder
    When I run "urn:urn-smith-tools:risk-scan:operation:contract-references" with:
      """
      text: "import y from \"../other/b.contract.yaml\";"
      from: "src/deep/a.ts"
      targets: 
        - "src/api.contract.yaml"
        - "src/api.generated.ts"
        - "other/b.contract.yaml"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A path from the root of the repository
    When I run "urn:urn-smith-tools:risk-scan:operation:contract-references" with:
      """
      text: "load(\"src/api.contract.yaml\")"
      from: "tools/x.ts"
      targets: 
        - "src/api.contract.yaml"
        - "src/api.generated.ts"
        - "other/b.contract.yaml"
      """
    Then the output is "result":
      """
      - "src/api.contract.yaml"
      """

  Scenario: A bare specifier with no extension
    When I run "urn:urn-smith-tools:risk-scan:operation:contract-references" with:
      """
      text: "load(\"src/api.contract\")"
      from: "tools/x.ts"
      targets: 
        - "src/api.contract.yaml"
        - "src/api.generated.ts"
        - "other/b.contract.yaml"
      """
    Then the output is "result":
      """
      - "src/api.contract.yaml"
      """

  Scenario: A file at the root imports from a folder
    When I run "urn:urn-smith-tools:risk-scan:operation:contract-references" with:
      """
      text: "import z from \"./src/api.generated.ts\";"
      from: "a.ts"
      targets: 
        - "src/api.contract.yaml"
        - "src/api.generated.ts"
        - "other/b.contract.yaml"
      """
    Then the output is "result":
      """
      - "src/api.generated.ts"
      """

  Scenario: A relative import that resolves elsewhere
    When I run "urn:urn-smith-tools:risk-scan:operation:contract-references" with:
      """
      text: "import x from \"./other/api.generated.ts\"; const s = \"src/api\";"
      from: "src/a.ts"
      targets: 
        - "src/api.contract.yaml"
        - "src/api.generated.ts"
        - "other/b.contract.yaml"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Quotes with nothing between them
    When I run "urn:urn-smith-tools:risk-scan:operation:contract-references" with:
      """
      text: "const a = ''; const b = \"\";"
      from: "src/a.ts"
      targets: 
        - "src/api.contract.yaml"
        - "src/api.generated.ts"
        - "other/b.contract.yaml"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: No contract to look for
    When I run "urn:urn-smith-tools:risk-scan:operation:contract-references" with:
      """
      text: "import x from \"./api.generated.ts\";"
      from: "src/a.ts"
      targets: []
      """
    Then the output is "result":
      """
      []
      """
