Feature: path-patterns
  The code spans that may name a path, with the path each one names and the globs to match
  Lets the shell match only what the core asks for

  Scenario: A plain path keeps its text
    When I run "urn:urn-smith-tools:docs-check:operation:path-patterns" with:
      """
      refs: 
        - doc: "notes/a.md"
          target: "tool/main.ts"
      """
    Then the output is "result":
      """
      - doc: "notes/a.md"
        target: "tool/main.ts"
        trimmed: "tool/main.ts"
        globs: []
      """

  Scenario: A leading dot slash, a leading slash and a trailing slash are trimmed
    When I run "urn:urn-smith-tools:docs-check:operation:path-patterns" with:
      """
      refs: 
        - doc: "notes/a.md"
          target: "./tool/main.ts"
        - doc: "notes/a.md"
          target: "/tool/"
        - doc: "notes/a.md"
          target: "./x/"
      """
    Then the output is "result":
      """
      - doc: "notes/a.md"
        target: "./tool/main.ts"
        trimmed: "tool/main.ts"
        globs: []
      - doc: "notes/a.md"
        target: "/tool/"
        trimmed: "tool"
        globs: []
      - doc: "notes/a.md"
        target: "./x/"
        trimmed: "x"
        globs: []
      """

  Scenario: A glob is matched next to the doc and from the root
    When I run "urn:urn-smith-tools:docs-check:operation:path-patterns" with:
      """
      refs: 
        - doc: "notes/a.md"
          target: "tool/*.ts"
        - doc: "README.md"
          target: "*.md"
        - doc: "notes/a.md"
          target: "a?.md"
        - doc: "notes/a.md"
          target: "[ab].md"
      """
    Then the output is "result":
      """
      - doc: "notes/a.md"
        target: "tool/*.ts"
        trimmed: "tool/*.ts"
        globs: 
          - "notes/tool/*.ts"
          - "tool/*.ts"
      - doc: "README.md"
        target: "*.md"
        trimmed: "*.md"
        globs: 
          - "*.md"
          - "*.md"
      - doc: "notes/a.md"
        target: "a?.md"
        trimmed: "a?.md"
        globs: 
          - "notes/a?.md"
          - "a?.md"
      - doc: "notes/a.md"
        target: "[ab].md"
        trimmed: "[ab].md"
        globs: 
          - "notes/[ab].md"
          - "[ab].md"
      """

  Scenario: Spaces, URLs, flags and code are not paths
    When I run "urn:urn-smith-tools:docs-check:operation:path-patterns" with:
      """
      refs: 
        - doc: "notes/a.md"
          target: "npm run x"
        - doc: "notes/a.md"
          target: "https://x.y/z"
        - doc: "notes/a.md"
          target: "--flag"
        - doc: "notes/a.md"
          target: "@scope/pkg"
        - doc: "notes/a.md"
          target: "$HOME/x"
        - doc: "notes/a.md"
          target: "~/x"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Brackets, quotes and operators are not paths
    When I run "urn:urn-smith-tools:docs-check:operation:path-patterns" with:
      """
      refs: 
        - doc: "notes/a.md"
          target: "f(x)"
        - doc: "notes/a.md"
          target: "a=b"
        - doc: "notes/a.md"
          target: "<x>"
        - doc: "notes/a.md"
          target: "{a}"
        - doc: "notes/a.md"
          target: "a|b"
        - doc: "notes/a.md"
          target: "'a'"
        - doc: "notes/a.md"
          target: "\"a\""
      """
    Then the output is "result":
      """
      []
      """

  Scenario: An empty span and a lone slash are not paths
    When I run "urn:urn-smith-tools:docs-check:operation:path-patterns" with:
      """
      refs: 
        - doc: "notes/a.md"
          target: "/"
        - doc: "notes/a.md"
          target: "./"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: No spans give no patterns
    When I run "urn:urn-smith-tools:docs-check:operation:path-patterns" with:
      """
      refs: []
      """
    Then the output is "result":
      """
      []
      """
