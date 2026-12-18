Feature: pr-summary
  The summary block of a pull request, with the risk callout, a pie of its lines by Surface and one section for each Surface of its commits, and its labels
  Lets a reviewer read the commits of a pull request by what they change

  Scenario: Each commit sits under the Surface with most of its lines, in risk order
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat: one"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "a.md"
              added: 1
              deleted: 0
              surface: "docs"
              lockfile: false
            - path: "tools/a.ts"
              added: 3
              deleted: 0
              surface: "code"
              lockfile: false
        - subject: "feat: two"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: ".github/x.yml"
              added: 1
              deleted: 0
              surface: "build"
              lockfile: false
        - subject: "docs: three"
          type: "docs"
          reason: "Because it helps."
          files: 
            - path: "b.md"
              added: 1
              deleted: 0
              surface: "docs"
              lockfile: false
        - subject: "feat: four"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "c.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
            - path: "c.test.ts"
              added: 1
              deleted: 0
              surface: "test"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "a.md"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "tools/a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-1"
        - path: ".github/x.yml"
          url: "https://github.com/o/r/pull/7/files#diff-2"
        - path: "b.md"
          url: "https://github.com/o/r/pull/7/files#diff-3"
        - path: "c.ts"
          url: "https://github.com/o/r/pull/7/files#diff-4"
        - path: "c.test.ts"
          url: "https://github.com/o/r/pull/7/files#diff-5"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 8 lines changed, by surface\n    \"Code Changes\" : 4\n    \"Documentation Changes\" : 2\n    \"Build Changes\" : 1\n    \"Test Changes\" : 1\n```\n\n### Code Changes\n\n- **One**\\\n  Because it helps.\\\n  4 lines to read \u00b7 start at [`tools/a.ts`](https://github.com/o/r/pull/7/files#diff-1)\n- **Four**\\\n  Because it helps.\\\n  2 lines to read \u00b7 start at [`c.test.ts`](https://github.com/o/r/pull/7/files#diff-5)\n\n### Build Changes\n\n- **Two**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`.github/x.yml`](https://github.com/o/r/pull/7/files#diff-2)\n\n### Documentation Changes\n\n- **Three**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`b.md`](https://github.com/o/r/pull/7/files#diff-3)\n<!-- pr-summary:end -->"
      labels: 
        - "type: docs"
        - "type: feat"
      """

  Scenario: A tie goes to the riskier Surface
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat: tie"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "a.md"
              added: 2
              deleted: 0
              surface: "docs"
              lockfile: false
            - path: "a.ts"
              added: 1
              deleted: 1
              surface: "code"
              lockfile: false
            - path: "db/a.sql"
              added: 2
              deleted: 0
              surface: "schema"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "a.md"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-1"
        - path: "db/a.sql"
          url: "https://github.com/o/r/pull/7/files#diff-2"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 6 lines changed, by surface\n    \"Schema Changes\" : 2\n    \"Code Changes\" : 2\n    \"Documentation Changes\" : 2\n```\n\n### Schema Changes\n\n- **Tie**\\\n  Because it helps.\\\n  6 lines to read \u00b7 start at [`a.md`](https://github.com/o/r/pull/7/files#diff-0)\n<!-- pr-summary:end -->"
      labels: 
        - "type: feat"
      """

  Scenario: A commit with no files is listed apart
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "chore: nothing"
          type: "chore"
          reason: "Because it helps."
          files: []
        - subject: "feat: a"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "a.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 1 line changed, by surface\n    \"Code Changes\" : 1\n```\n\n### Code Changes\n\n- **A**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0)\n\n### Empty Commits\n\n- **Nothing**\\\n  Because it helps.\\\n  0 lines to read\n<!-- pr-summary:end -->"
      labels: 
        - "type: chore"
        - "type: feat"
      """

  Scenario: A commit of empty files sits under their Surface
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat: empty"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "a.ts"
              added: 0
              deleted: 0
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n### Code Changes\n\n- **Empty**\\\n  Because it helps.\\\n  0 lines to read \u00b7 start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0)\n<!-- pr-summary:end -->"
      labels: 
        - "type: feat"
      """

  Scenario: A reason on several lines becomes one line
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat: add a | pipe"
          type: "feat"
          reason: "Line one.\nLine two.\n  Line three.  "
          files: 
            - path: "tools/a.ts"
              added: 3
              deleted: 0
              surface: "code"
              lockfile: false
            - path: "tools/b.ts"
              added: 9
              deleted: 0
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "tools/a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "tools/b.ts"
          url: "https://github.com/o/r/pull/7/files#diff-1"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 12 lines changed, by surface\n    \"Code Changes\" : 12\n```\n\n### Code Changes\n\n- **Add a | pipe**\\\n  Line one. Line two. Line three.\\\n  12 lines to read \u00b7 start at [`tools/b.ts`](https://github.com/o/r/pull/7/files#diff-1)\n<!-- pr-summary:end -->"
      labels: 
        - "type: feat"
      """

  Scenario: Lockfile lines are shown apart and never picked as the place to start
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "build: lock"
          type: "build"
          reason: "Because it helps."
          files: 
            - path: "package-lock.json"
              added: 5000
              deleted: 0
              surface: "deps"
              lockfile: true
            - path: "package.json"
              added: 4
              deleted: 0
              surface: "deps"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "package-lock.json"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "package.json"
          url: "https://github.com/o/r/pull/7/files#diff-1"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 5,004 lines changed, by surface\n    \"Dependency Changes\" : 5004\n```\n\n### Dependency Changes\n\n- **Lock**\\\n  Because it helps.\\\n  4 lines to read \u00b7 5,000 lockfile lines \u00b7 start at [`package.json`](https://github.com/o/r/pull/7/files#diff-1)\n<!-- pr-summary:end -->"
      labels: 
        - "type: build"
      """

  Scenario: A commit of only a lockfile starts at the lockfile
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "chore: lock"
          type: "chore"
          reason: "Because it helps."
          files: 
            - path: "package-lock.json"
              added: 1200
              deleted: 30
              surface: "deps"
              lockfile: true
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "package-lock.json"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 1,230 lines changed, by surface\n    \"Dependency Changes\" : 1230\n```\n\n### Dependency Changes\n\n- **Lock**\\\n  Because it helps.\\\n  0 lines to read \u00b7 1,230 lockfile lines \u00b7 start at [`package-lock.json`](https://github.com/o/r/pull/7/files#diff-0)\n<!-- pr-summary:end -->"
      labels: 
        - "type: chore"
      """

  Scenario: The biggest file is the place to start, then the first path
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat: pick"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "b.ts"
              added: 2
              deleted: 1
              surface: "code"
              lockfile: false
            - path: "a.ts"
              added: 3
              deleted: 0
              surface: "code"
              lockfile: false
            - path: "c.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "b.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-1"
        - path: "c.ts"
          url: "https://github.com/o/r/pull/7/files#diff-2"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 7 lines changed, by surface\n    \"Code Changes\" : 7\n```\n\n### Code Changes\n\n- **Pick**\\\n  Because it helps.\\\n  7 lines to read \u00b7 start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-1)\n<!-- pr-summary:end -->"
      labels: 
        - "type: feat"
      """

  Scenario: A commit with no reason is flagged and labelled
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "fix: x"
          type: "fix"
          reason: ""
          files: 
            - path: "a.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
        - subject: "fix: y"
          type: "fix"
          reason: "   "
          files: 
            - path: "b.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "b.ts"
          url: "https://github.com/o/r/pull/7/files#diff-1"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 2 lines changed, by surface\n    \"Code Changes\" : 2\n```\n\n### Code Changes\n\n- **X**\\\n  \u26a0\ufe0f No reason given.\\\n  1 line to read \u00b7 start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0)\n- **Y**\\\n  \u26a0\ufe0f No reason given.\\\n  1 line to read \u00b7 start at [`b.ts`](https://github.com/o/r/pull/7/files#diff-1)\n<!-- pr-summary:end -->"
      labels: 
        - "type: fix"
        - "needs: commit reasons"
      """

  Scenario: Labels name each type once, in order
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "refactor: a"
          type: "refactor"
          reason: "Because it helps."
          files: 
            - path: "a.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
        - subject: "feat: b"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "b.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
        - subject: "feat(x)!: c"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "c.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
        - subject: "odd subject"
          type: "untyped"
          reason: "Because it helps."
          files: 
            - path: "d.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "b.ts"
          url: "https://github.com/o/r/pull/7/files#diff-1"
        - path: "c.ts"
          url: "https://github.com/o/r/pull/7/files#diff-2"
        - path: "d.ts"
          url: "https://github.com/o/r/pull/7/files#diff-3"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 4 lines changed, by surface\n    \"Code Changes\" : 4\n```\n\n### Code Changes\n\n- **A**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0)\n- **B**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`b.ts`](https://github.com/o/r/pull/7/files#diff-1)\n- **C**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`c.ts`](https://github.com/o/r/pull/7/files#diff-2)\n- **Odd subject**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`d.ts`](https://github.com/o/r/pull/7/files#diff-3)\n<!-- pr-summary:end -->"
      labels: 
        - "type: feat"
        - "type: refactor"
        - "type: untyped"
      """

  Scenario: A scope and a bang leave the title
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat(api)!: drop the old route"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "a.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
        - subject: "fix:  spaced"
          type: "fix"
          reason: "Because it helps."
          files: 
            - path: "b.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
        - subject: "no type here"
          type: "untyped"
          reason: "Because it helps."
          files: 
            - path: "c.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "b.ts"
          url: "https://github.com/o/r/pull/7/files#diff-1"
        - path: "c.ts"
          url: "https://github.com/o/r/pull/7/files#diff-2"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 3 lines changed, by surface\n    \"Code Changes\" : 3\n```\n\n### Code Changes\n\n- **Drop the old route**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0)\n- **Spaced**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`b.ts`](https://github.com/o/r/pull/7/files#diff-1)\n- **No type here**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`c.ts`](https://github.com/o/r/pull/7/files#diff-2)\n<!-- pr-summary:end -->"
      labels: 
        - "type: feat"
        - "type: fix"
        - "type: untyped"
      """

  Scenario: The pie has one slice per Surface, counting every changed line
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat: a"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "a.ts"
              added: 10
              deleted: 0
              surface: "code"
              lockfile: false
            - path: "package-lock.json"
              added: 90
              deleted: 0
              surface: "deps"
              lockfile: true
            - path: "package.json"
              added: 2
              deleted: 0
              surface: "deps"
              lockfile: false
        - subject: "docs: b"
          type: "docs"
          reason: "Because it helps."
          files: 
            - path: "b.md"
              added: 5
              deleted: 0
              surface: "docs"
              lockfile: false
        - subject: "feat: c"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "c.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "package-lock.json"
          url: "https://github.com/o/r/pull/7/files#diff-1"
        - path: "package.json"
          url: "https://github.com/o/r/pull/7/files#diff-2"
        - path: "b.md"
          url: "https://github.com/o/r/pull/7/files#diff-3"
        - path: "c.ts"
          url: "https://github.com/o/r/pull/7/files#diff-4"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 108 lines changed, by surface\n    \"Dependency Changes\" : 92\n    \"Code Changes\" : 11\n    \"Documentation Changes\" : 5\n```\n\n### Code Changes\n\n- **A**\\\n  Because it helps.\\\n  12 lines to read \u00b7 90 lockfile lines \u00b7 start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0)\n- **C**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`c.ts`](https://github.com/o/r/pull/7/files#diff-4)\n\n### Documentation Changes\n\n- **B**\\\n  Because it helps.\\\n  5 lines to read \u00b7 start at [`b.md`](https://github.com/o/r/pull/7/files#diff-3)\n<!-- pr-summary:end -->"
      labels: 
        - "type: docs"
        - "type: feat"
      """

  Scenario: Large counts get commas
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat: big"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "a.ts"
              added: 1500
              deleted: 234
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 1,734 lines changed, by surface\n    \"Code Changes\" : 1734\n```\n\n### Code Changes\n\n- **Big**\\\n  Because it helps.\\\n  1,734 lines to read \u00b7 start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0)\n<!-- pr-summary:end -->"
      labels: 
        - "type: feat"
      """

  Scenario: One line to read
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat: tiny"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "a.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 1 line changed, by surface\n    \"Code Changes\" : 1\n```\n\n### Code Changes\n\n- **Tiny**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0)\n<!-- pr-summary:end -->"
      labels: 
        - "type: feat"
      """

  Scenario: One lockfile line
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "build: bump"
          type: "build"
          reason: "Because it helps."
          files: 
            - path: "package-lock.json"
              added: 1
              deleted: 0
              surface: "deps"
              lockfile: true
            - path: "package.json"
              added: 1
              deleted: 0
              surface: "deps"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "package-lock.json"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "package.json"
          url: "https://github.com/o/r/pull/7/files#diff-1"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 2 lines changed, by surface\n    \"Dependency Changes\" : 2\n```\n\n### Dependency Changes\n\n- **Bump**\\\n  Because it helps.\\\n  1 line to read \u00b7 1 lockfile line \u00b7 start at [`package.json`](https://github.com/o/r/pull/7/files#diff-1)\n<!-- pr-summary:end -->"
      labels: 
        - "type: build"
      """

  Scenario: A pull request with no commits has only the callout
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: []
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: []
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n<!-- pr-summary:end -->"
      labels: []
      """

  Scenario: A file with no link starts at an empty link
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat: a"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "a.ts"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: []
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 1 line changed, by surface\n    \"Code Changes\" : 1\n```\n\n### Code Changes\n\n- **A**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`a.ts`]()\n<!-- pr-summary:end -->"
      labels: 
        - "type: feat"
      """

  Scenario: Every Surface has its own section
    When I run "urn:urn-smith-tools:pr-summary:operation:pr-summary" with:
      """
      callout: "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**"
      commits: 
        - subject: "feat: docs"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "docs.x"
              added: 1
              deleted: 0
              surface: "docs"
              lockfile: false
        - subject: "feat: test"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "test.x"
              added: 1
              deleted: 0
              surface: "test"
              lockfile: false
        - subject: "feat: build"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "build.x"
              added: 1
              deleted: 0
              surface: "build"
              lockfile: false
        - subject: "feat: code"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "code.x"
              added: 1
              deleted: 0
              surface: "code"
              lockfile: false
        - subject: "feat: deps"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "deps.x"
              added: 1
              deleted: 0
              surface: "deps"
              lockfile: false
        - subject: "feat: config"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "config.x"
              added: 1
              deleted: 0
              surface: "config"
              lockfile: false
        - subject: "feat: instruction"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "instruction.x"
              added: 1
              deleted: 0
              surface: "instruction"
              lockfile: false
        - subject: "feat: contract"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "contract.x"
              added: 1
              deleted: 0
              surface: "contract"
              lockfile: false
        - subject: "feat: schema"
          type: "feat"
          reason: "Because it helps."
          files: 
            - path: "schema.x"
              added: 1
              deleted: 0
              surface: "schema"
              lockfile: false
      names: 
        schema: "Schema Changes"
        contract: "Contract Changes"
        instruction: "Instruction Changes"
        config: "Config Changes"
        deps: "Dependency Changes"
        code: "Code Changes"
        build: "Build Changes"
        test: "Test Changes"
        docs: "Documentation Changes"
      links: 
        - path: "docs.x"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "test.x"
          url: "https://github.com/o/r/pull/7/files#diff-1"
        - path: "build.x"
          url: "https://github.com/o/r/pull/7/files#diff-2"
        - path: "code.x"
          url: "https://github.com/o/r/pull/7/files#diff-3"
        - path: "deps.x"
          url: "https://github.com/o/r/pull/7/files#diff-4"
        - path: "config.x"
          url: "https://github.com/o/r/pull/7/files#diff-5"
        - path: "instruction.x"
          url: "https://github.com/o/r/pull/7/files#diff-6"
        - path: "contract.x"
          url: "https://github.com/o/r/pull/7/files#diff-7"
        - path: "schema.x"
          url: "https://github.com/o/r/pull/7/files#diff-8"
      """
    Then the output is "result":
      """
      markdown: "<!-- pr-summary:start -->\n> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n\n```mermaid\npie showData title 9 lines changed, by surface\n    \"Schema Changes\" : 1\n    \"Contract Changes\" : 1\n    \"Instruction Changes\" : 1\n    \"Config Changes\" : 1\n    \"Dependency Changes\" : 1\n    \"Code Changes\" : 1\n    \"Build Changes\" : 1\n    \"Test Changes\" : 1\n    \"Documentation Changes\" : 1\n```\n\n### Schema Changes\n\n- **Schema**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`schema.x`](https://github.com/o/r/pull/7/files#diff-8)\n\n### Contract Changes\n\n- **Contract**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`contract.x`](https://github.com/o/r/pull/7/files#diff-7)\n\n### Instruction Changes\n\n- **Instruction**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`instruction.x`](https://github.com/o/r/pull/7/files#diff-6)\n\n### Config Changes\n\n- **Config**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`config.x`](https://github.com/o/r/pull/7/files#diff-5)\n\n### Dependency Changes\n\n- **Deps**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`deps.x`](https://github.com/o/r/pull/7/files#diff-4)\n\n### Code Changes\n\n- **Code**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`code.x`](https://github.com/o/r/pull/7/files#diff-3)\n\n### Build Changes\n\n- **Build**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`build.x`](https://github.com/o/r/pull/7/files#diff-2)\n\n### Test Changes\n\n- **Test**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`test.x`](https://github.com/o/r/pull/7/files#diff-1)\n\n### Documentation Changes\n\n- **Docs**\\\n  Because it helps.\\\n  1 line to read \u00b7 start at [`docs.x`](https://github.com/o/r/pull/7/files#diff-0)\n<!-- pr-summary:end -->"
      labels: 
        - "type: feat"
      """
