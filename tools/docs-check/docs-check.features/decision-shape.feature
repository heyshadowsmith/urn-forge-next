Feature: decision-shape
  The problems in the status, date, pull request link, sections, options and code links of a decision record
  Keeps each decision record complete and its links true

  Scenario: A complete record passes
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A record with no H1 fails at once
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "Status: accepted"
        - number: 2
          text: ""
      blocks: 
        - kind: "paragraph"
          lines: 
            - number: 1
              text: "Status: accepted"
      links: []
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 1
        message: "a decision record starts with one H1"
      """

  Scenario: A record with text before its H1 points at the text
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "Intro"
        - number: 2
          text: ""
        - number: 3
          text: "# 0002: Late"
        - number: 4
          text: ""
      blocks: 
        - kind: "paragraph"
          lines: 
            - number: 1
              text: "Intro"
        - kind: "heading"
          level: 1
          title: "0002: Late"
          lines: 
            - number: 3
              text: "# 0002: Late"
      links: []
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 1
        message: "a decision record starts with one H1"
      """

  Scenario: A record that starts with an H2 fails at once
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "## 0002"
        - number: 2
          text: ""
      blocks: 
        - kind: "heading"
          level: 2
          title: "0002"
          lines: 
            - number: 1
              text: "## 0002"
      links: []
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 1
        message: "a decision record starts with one H1"
      """

  Scenario: A record with no status fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Date: 2026-12-06"
        - number: 4
          text: ""
        - number: 5
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 6
          text: ""
        - number: 7
          text: "## Context"
        - number: 8
          text: ""
        - number: 9
          text: "Text."
        - number: 10
          text: ""
        - number: 11
          text: "## Options considered"
        - number: 12
          text: ""
        - number: 13
          text: "- A lost, because b."
        - number: 14
          text: ""
        - number: 15
          text: "## Decision"
        - number: 16
          text: ""
        - number: 17
          text: "Text."
        - number: 18
          text: ""
        - number: 19
          text: "## Consequences"
        - number: 20
          text: ""
        - number: 21
          text: "Text."
        - number: 22
          text: ""
        - number: 23
          text: "## Code"
        - number: 24
          text: ""
        - number: 25
          text: "- [`a.ts`](../a.ts)"
        - number: 26
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 7
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 9
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 11
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 13
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 15
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 17
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 19
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 21
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 23
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 25
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 5
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 25
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        message: "needs a \"Status: accepted\", \"Status: superseded by NNNN\" or \"Status: amended by NNNN\" line naming an existing record"
      """

  Scenario: A record with another status fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: proposed"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: proposed"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 3
        message: "needs a \"Status: accepted\", \"Status: superseded by NNNN\" or \"Status: amended by NNNN\" line naming an existing record"
      """

  Scenario: A record superseded by an existing record passes
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: superseded by 0001"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: superseded by 0001"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A record superseded by a missing record fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: superseded by 0009"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: superseded by 0009"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 3
        message: "needs a \"Status: accepted\", \"Status: superseded by NNNN\" or \"Status: amended by NNNN\" line naming an existing record"
      """

  Scenario: A superseded record does not check its code links
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: superseded by 0001"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: superseded by 0001"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: false
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A record amended by an existing record passes
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: amended by 0001"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: amended by 0001"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A record amended by a missing record fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: amended by 0009"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: amended by 0009"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 3
        message: "needs a \"Status: accepted\", \"Status: superseded by NNNN\" or \"Status: amended by NNNN\" line naming an existing record"
      """

  Scenario: An amended record checks its code links
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: amended by 0001"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: amended by 0001"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: false
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 27
        message: "## Code links to `../a.ts`, which does not exist"
      """

  Scenario: A record with no date fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 6
          text: ""
        - number: 7
          text: "## Context"
        - number: 8
          text: ""
        - number: 9
          text: "Text."
        - number: 10
          text: ""
        - number: 11
          text: "## Options considered"
        - number: 12
          text: ""
        - number: 13
          text: "- A lost, because b."
        - number: 14
          text: ""
        - number: 15
          text: "## Decision"
        - number: 16
          text: ""
        - number: 17
          text: "Text."
        - number: 18
          text: ""
        - number: 19
          text: "## Consequences"
        - number: 20
          text: ""
        - number: 21
          text: "Text."
        - number: 22
          text: ""
        - number: 23
          text: "## Code"
        - number: 24
          text: ""
        - number: 25
          text: "- [`a.ts`](../a.ts)"
        - number: 26
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 7
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 9
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 11
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 13
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 15
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 17
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 19
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 21
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 23
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 25
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 5
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 25
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: A date in another format fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 06/12/2026"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 06/12/2026"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: A day that does not exist fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-02-30"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-02-30"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: A leap day passes in a leap year
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2024-02-29"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2024-02-29"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A leap day fails in a year that is not a leap year
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2023-02-29"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2023-02-29"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: A leap day fails in a century that is not a leap year
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 1900-02-29"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 1900-02-29"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: A leap day passes in a century that is a leap year
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2000-02-29"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2000-02-29"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Month 13 fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-13-01"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-13-01"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: Month 0 fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-00-10"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-00-10"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: Day 0 fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-01-00"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-01-00"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: The last day of a long month passes
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-31"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-31"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Day 31 of a short month fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-04-31"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-04-31"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: Day 31 of June fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-06-31"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-06-31"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: Day 31 of September fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-09-31"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-09-31"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: Day 31 of November fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-11-31"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-11-31"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: The last day of a short month passes
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-04-30"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-04-30"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Day 32 fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-01-32"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-01-32"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: Day 30 of February fails in a leap year
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2024-02-30"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2024-02-30"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 5
        message: "needs a \"Date: YYYY-MM-DD\" line with the day of the decision"
      """

  Scenario: The last day of February passes
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-02-28"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-02-28"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The last day of January passes
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-01-31"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-01-31"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The first day of a month passes
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-03-01"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-03-01"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A pending PR asks for the link
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: pending"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: pending"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 7
        message: "says \"PR: pending\"; once the pull request is open, replace it with a link such as \"PR: [#12](\u2026/pull/12)\""
      """

  Scenario: A PR line with no link fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: #5"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: #5"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 7
        message: "needs a \"PR: [#N](https://github.com/o/r/pull/N)\" line linking the pull request that made the decision"
      """

  Scenario: A PR link to another number fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/6)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/6)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/6"
          line: 7
          resolved: "https://github.com/o/r/pull/6"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 7
        message: "needs a \"PR: [#N](https://github.com/o/r/pull/N)\" line linking the pull request that made the decision"
      """

  Scenario: A PR link to another repository fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/x/y/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/x/y/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/x/y/pull/5"
          line: 7
          resolved: "https://github.com/x/y/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 7
        message: "needs a \"PR: [#N](https://github.com/o/r/pull/N)\" line linking the pull request that made the decision"
      """

  Scenario: A PR link to any repository passes when no repository is set
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/x/y/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/x/y/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/x/y/pull/5"
          line: 7
          resolved: "https://github.com/x/y/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A bad PR line with no repository set names a placeholder
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: none"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: none"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 7
        message: "needs a \"PR: [#N](<repo_url>/pull/N)\" line linking the pull request that made the decision"
      """

  Scenario: A record with no PR line fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "## Context"
        - number: 8
          text: ""
        - number: 9
          text: "Text."
        - number: 10
          text: ""
        - number: 11
          text: "## Options considered"
        - number: 12
          text: ""
        - number: 13
          text: "- A lost, because b."
        - number: 14
          text: ""
        - number: 15
          text: "## Decision"
        - number: 16
          text: ""
        - number: 17
          text: "Text."
        - number: 18
          text: ""
        - number: 19
          text: "## Consequences"
        - number: 20
          text: ""
        - number: 21
          text: "Text."
        - number: 22
          text: ""
        - number: 23
          text: "## Code"
        - number: 24
          text: ""
        - number: 25
          text: "- [`a.ts`](../a.ts)"
        - number: 26
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 7
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 9
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 11
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 13
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 15
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 17
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 19
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 21
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 23
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 25
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "../a.ts"
          line: 25
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        message: "needs a \"PR: [#N](https://github.com/o/r/pull/N)\" line linking the pull request that made the decision"
      """

  Scenario: Sections in another order fail and stop the checks
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Decision"
        - number: 14
          text: ""
        - number: 15
          text: "Text."
        - number: 16
          text: ""
        - number: 17
          text: "## Options considered"
        - number: 18
          text: ""
        - number: 19
          text: "- A lost, because b."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 13
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 15
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 17
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 19
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        message: "has exactly the sections ## Context, ## Options considered, ## Decision, ## Consequences, ## Code, in that order"
      """

  Scenario: A missing section fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Code"
        - number: 22
          text: ""
        - number: 23
          text: "- [`a.ts`](../a.ts)"
        - number: 24
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 21
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 23
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 23
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        message: "has exactly the sections ## Context, ## Options considered, ## Decision, ## Consequences, ## Code, in that order"
      """

  Scenario: Options with no list fail
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "Text."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "paragraph"
          lines: 
            - number: 15
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 13
        message: "## Options considered lists each option that lost, with why it lost"
      """

  Scenario: A list in the Context section does not count as options
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "- a list"
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "Text."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "list"
          lines: 
            - number: 11
              text: "- a list"
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "paragraph"
          lines: 
            - number: 15
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 13
        message: "## Options considered lists each option that lost, with why it lost"
      """

  Scenario: A list in another section does not count as options
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "Text."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "- a list"
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "paragraph"
          lines: 
            - number: 15
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "list"
          lines: 
            - number: 19
              text: "- a list"
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 13
        message: "## Options considered lists each option that lost, with why it lost"
      """

  Scenario: Code with no links fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "Text."
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "paragraph"
          lines: 
            - number: 27
              text: "Text."
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 25
        message: "## Code links each file or folder that carries out the decision"
      """

  Scenario: A code link to a missing file fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: false
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 27
        message: "## Code links to `../a.ts`, which does not exist"
      """

  Scenario: A code link that does not resolve fails
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          exists: false
          on-github: false
          same-site: false
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 27
        message: "## Code links to `../a.ts`, which does not exist"
      """

  Scenario: A link above the Code section is not a code link
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "See [a](../a.ts)."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "Text."
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "See [a](../a.ts)."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "paragraph"
          lines: 
            - number: 27
              text: "Text."
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 11
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 25
        message: "## Code links each file or folder that carries out the decision"
      """

  Scenario: A code link out of the docs site asks for a GitHub link
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: false
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 27
        message: "## Code links to `../a.ts` outside the docs site; link to it on GitHub at https://github.com/o/r/blob/main/a.ts"
      """

  Scenario: A code link out of the docs site with no repository set names no URL
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: false
      numbers: 
        - "0001"
        - "0002"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 27
        message: "## Code links to `../a.ts` outside the docs site; link to it on GitHub"
      """

  Scenario: A code link in the same docs site passes
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A GitHub code link out of the docs site passes
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: true
          same-site: false
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each bad code link fails on its own line
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: "- [`b.ts`](../b.ts)"
        - number: 29
          text: "- [`c.ts`](../c.ts)"
        - number: 30
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
            - number: 28
              text: "- [`b.ts`](../b.ts)"
            - number: 29
              text: "- [`c.ts`](../c.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: true
        - target: "../b.ts"
          line: 28
          resolved: "b.ts"
          exists: false
          on-github: false
          same-site: true
        - target: "../c.ts"
          line: 29
          exists: false
          on-github: false
          same-site: false
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 28
        message: "## Code links to `../b.ts`, which does not exist"
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 29
        message: "## Code links to `../c.ts`, which does not exist"
      """

  Scenario: A code link with no path does not exist, whatever the other facts say
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          exists: true
          on-github: false
          same-site: false
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: true
      """
    Then the output is "result":
      """
      - rule: "decision-shape"
        path: "decisions/0002-do-a-thing.md"
        line: 27
        message: "## Code links to `../a.ts`, which does not exist"
      """

  Scenario: A record outside a docs site may link to any file of the repository
    When I run "urn:urn-smith-tools:docs-check:operation:decision-shape" with:
      """
      path: "decisions/0002-do-a-thing.md"
      prose: 
        - number: 1
          text: "# 0002: Do a thing"
        - number: 2
          text: ""
        - number: 3
          text: "Status: accepted"
        - number: 4
          text: ""
        - number: 5
          text: "Date: 2026-12-06"
        - number: 6
          text: ""
        - number: 7
          text: "PR: [#5](https://github.com/o/r/pull/5)"
        - number: 8
          text: ""
        - number: 9
          text: "## Context"
        - number: 10
          text: ""
        - number: 11
          text: "Text."
        - number: 12
          text: ""
        - number: 13
          text: "## Options considered"
        - number: 14
          text: ""
        - number: 15
          text: "- A lost, because b."
        - number: 16
          text: ""
        - number: 17
          text: "## Decision"
        - number: 18
          text: ""
        - number: 19
          text: "Text."
        - number: 20
          text: ""
        - number: 21
          text: "## Consequences"
        - number: 22
          text: ""
        - number: 23
          text: "Text."
        - number: 24
          text: ""
        - number: 25
          text: "## Code"
        - number: 26
          text: ""
        - number: 27
          text: "- [`a.ts`](../a.ts)"
        - number: 28
          text: ""
      blocks: 
        - kind: "heading"
          level: 1
          title: "0002: Do a thing"
          lines: 
            - number: 1
              text: "# 0002: Do a thing"
        - kind: "paragraph"
          lines: 
            - number: 3
              text: "Status: accepted"
        - kind: "paragraph"
          lines: 
            - number: 5
              text: "Date: 2026-12-06"
        - kind: "paragraph"
          lines: 
            - number: 7
              text: "PR: [#5](https://github.com/o/r/pull/5)"
        - kind: "heading"
          level: 2
          title: "Context"
          lines: 
            - number: 9
              text: "## Context"
        - kind: "paragraph"
          lines: 
            - number: 11
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Options considered"
          lines: 
            - number: 13
              text: "## Options considered"
        - kind: "list"
          lines: 
            - number: 15
              text: "- A lost, because b."
        - kind: "heading"
          level: 2
          title: "Decision"
          lines: 
            - number: 17
              text: "## Decision"
        - kind: "paragraph"
          lines: 
            - number: 19
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Consequences"
          lines: 
            - number: 21
              text: "## Consequences"
        - kind: "paragraph"
          lines: 
            - number: 23
              text: "Text."
        - kind: "heading"
          level: 2
          title: "Code"
          lines: 
            - number: 25
              text: "## Code"
        - kind: "list"
          lines: 
            - number: 27
              text: "- [`a.ts`](../a.ts)"
      links: 
        - target: "https://github.com/o/r/pull/5"
          line: 7
          resolved: "https://github.com/o/r/pull/5"
          exists: false
          on-github: false
          same-site: false
        - target: "../a.ts"
          line: 27
          resolved: "a.ts"
          exists: true
          on-github: false
          same-site: false
      numbers: 
        - "0001"
        - "0002"
      repo-url: "https://github.com/o/r"
      in-site: false
      """
    Then the output is "result":
      """
      []
      """
