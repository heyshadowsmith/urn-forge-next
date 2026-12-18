Feature: sort-failures
  The gaps in the order of their rule, then their path, then their line
  Lists the gaps in the same order on every run

  Scenario: Gaps sort by rule, then path, then line
    When I run "urn:urn-smith-tools:docs-check:operation:sort-failures" with:
      """
      failures: 
        - rule: "drift"
          path: "b"
          message: "m"
        - rule: "links-resolve"
          path: "b.md"
          line: 9
          message: "m"
        - rule: "links-resolve"
          path: "b.md"
          line: 2
          message: "m"
        - rule: "links-resolve"
          path: "a.md"
          line: 5
          message: "m"
        - rule: "readme-required"
          path: "z"
          message: "m"
      """
    Then the output is "result":
      """
      - rule: "readme-required"
        path: "z"
        message: "m"
      - rule: "links-resolve"
        path: "a.md"
        line: 5
        message: "m"
      - rule: "links-resolve"
        path: "b.md"
        line: 2
        message: "m"
      - rule: "links-resolve"
        path: "b.md"
        line: 9
        message: "m"
      - rule: "drift"
        path: "b"
        message: "m"
      """

  Scenario: A gap with no line comes before line 1
    When I run "urn:urn-smith-tools:docs-check:operation:sort-failures" with:
      """
      failures: 
        - rule: "paths-exist"
          path: "a.md"
          line: 1
          message: "m"
        - rule: "paths-exist"
          path: "a.md"
          message: "n"
      """
    Then the output is "result":
      """
      - rule: "paths-exist"
        path: "a.md"
        message: "n"
      - rule: "paths-exist"
        path: "a.md"
        line: 1
        message: "m"
      """

  Scenario: A gap with no line and a gap on line 0 keep their order
    When I run "urn:urn-smith-tools:docs-check:operation:sort-failures" with:
      """
      failures: 
        - rule: "paths-exist"
          path: "a.md"
          line: 0
          message: "m"
        - rule: "paths-exist"
          path: "a.md"
          message: "n"
      """
    Then the output is "result":
      """
      - rule: "paths-exist"
        path: "a.md"
        line: 0
        message: "m"
      - rule: "paths-exist"
        path: "a.md"
        message: "n"
      """

  Scenario: Equal gaps keep their order
    When I run "urn:urn-smith-tools:docs-check:operation:sort-failures" with:
      """
      failures: 
        - rule: "drift"
          path: "a"
          message: "first"
        - rule: "drift"
          path: "a"
          message: "second"
      """
    Then the output is "result":
      """
      - rule: "drift"
        path: "a"
        message: "first"
      - rule: "drift"
        path: "a"
        message: "second"
      """

  Scenario: No gaps stay none
    When I run "urn:urn-smith-tools:docs-check:operation:sort-failures" with:
      """
      failures: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Every rule has its place
    When I run "urn:urn-smith-tools:docs-check:operation:sort-failures" with:
      """
      failures: 
        - rule: "decision-needed"
          path: "p"
          message: "m"
        - rule: "drift"
          path: "p"
          message: "m"
        - rule: "scripts-exist"
          path: "p"
          message: "m"
        - rule: "paths-exist"
          path: "p"
          message: "m"
        - rule: "links-resolve"
          path: "p"
          message: "m"
        - rule: "no-duplicates"
          path: "p"
          message: "m"
        - rule: "vendored-dropped"
          path: "p"
          message: "m"
        - rule: "decision-shape"
          path: "p"
          message: "m"
        - rule: "page-summary"
          path: "p"
          message: "m"
        - rule: "index-shape"
          path: "p"
          message: "m"
        - rule: "readme-shape"
          path: "p"
          message: "m"
        - rule: "agents-imports-only"
          path: "p"
          message: "m"
        - rule: "index-lists-pages"
          path: "p"
          message: "m"
        - rule: "readme-lists-children"
          path: "p"
          message: "m"
        - rule: "readme-required"
          path: "p"
          message: "m"
      """
    Then the output is "result":
      """
      - rule: "readme-required"
        path: "p"
        message: "m"
      - rule: "readme-lists-children"
        path: "p"
        message: "m"
      - rule: "index-lists-pages"
        path: "p"
        message: "m"
      - rule: "agents-imports-only"
        path: "p"
        message: "m"
      - rule: "readme-shape"
        path: "p"
        message: "m"
      - rule: "index-shape"
        path: "p"
        message: "m"
      - rule: "page-summary"
        path: "p"
        message: "m"
      - rule: "decision-shape"
        path: "p"
        message: "m"
      - rule: "vendored-dropped"
        path: "p"
        message: "m"
      - rule: "no-duplicates"
        path: "p"
        message: "m"
      - rule: "links-resolve"
        path: "p"
        message: "m"
      - rule: "paths-exist"
        path: "p"
        message: "m"
      - rule: "scripts-exist"
        path: "p"
        message: "m"
      - rule: "drift"
        path: "p"
        message: "m"
      - rule: "decision-needed"
        path: "p"
        message: "m"
      """
