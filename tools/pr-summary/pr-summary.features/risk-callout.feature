Feature: risk-callout
  The callout at the top of a pull request description, with the headline of its verdict, where to look, what is missing, and the fold of its riskiest files
  Tells a reviewer in plain words how closely to read the pull request

  Scenario: The scan did not run
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      repo: "o/r"
      links: []
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Risk unknown: the risk scan did not run.** This PR has no verdict yet."
      """

  Scenario: A low risk with no file
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "auto"
        risk: 2
        band: "auto"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: []
      repo: "o/r"
      links: []
      """
    Then the output is "result":
      """
      "> [!TIP]\n> **Safe to skim: low risk (2 of 125).**\n> The PR changes no files."
      """

  Scenario: A normal review names the top file in a fold
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "src/b.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
          - path: "src/a.ts"
            surface: "code"
            s: 1
            o: 3
            d: 3
            rpn: 9
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "src/b.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "src/a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-1"
      bands: 
        auto: 
          low: 1
          high: 9
        review: 
          low: 10
          high: 39
        elevated: 
          low: 40
          high: 79
        blocked: 
          low: 80
          high: 125
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`b.ts`](https://github.com/o/r/pull/7/files#diff-0 \"src/b.ts\"), which changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`b.ts`](https://github.com/o/r/pull/7/files#diff-0 \"src/b.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 18 |\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-1 \"src/a.ts\") | 1/5 \u00b7 product code | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 9 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\nBands: auto 1\u20139 (safe to skim) \u00b7 **review 10\u201339 (normal review)** \u00b7 elevated 40\u201379 (read closely) \u00b7 blocked 80\u2013125 (don't merge)\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: An elevated file stands out
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "elevated"
        risk: 60
        band: "elevated"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "src/app.ts"
            surface: "code"
            s: 5
            o: 4
            d: 3
            rpn: 60
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "src/app.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!WARNING]\n> **Read this PR closely: elevated risk (60 of 125).**\n> Start at [`app.ts`](https://github.com/o/r/pull/7/files#diff-0 \"src/app.ts\"): it changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`app.ts`](https://github.com/o/r/pull/7/files#diff-0 \"src/app.ts\") | 5/5 \u00b7 product code | 4/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 60 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A blocked file stands out
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "blocked"
        risk: 100
        band: "blocked"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "db/x.sql"
            surface: "schema"
            s: 5
            o: 5
            d: 4
            rpn: 100
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "db/x.sql"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      bands: 
        auto: 
          low: 1
          high: 9
        review: 
          low: 10
          high: 39
        elevated: 
          low: 40
          high: 79
        blocked: 
          low: 80
          high: 125
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Don't merge this PR yet: blocked (100 of 125).**\n> Start at [`x.sql`](https://github.com/o/r/pull/7/files#diff-0 \"db/x.sql\"): it changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`x.sql`](https://github.com/o/r/pull/7/files#diff-0 \"db/x.sql\") | 5/5 \u00b7 schema | 5/5 \u00b7 changes 12 logic lines | 4/5 \u00b7 has 80% test coverage | 100 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\nBands: auto 1\u20139 (safe to skim) \u00b7 review 10\u201339 (normal review) \u00b7 elevated 40\u201379 (read closely) \u00b7 **blocked 80\u2013125 (don't merge)**\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: An elevated test file does not stand out
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "elevated"
        risk: 48
        band: "elevated"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.test.ts"
            surface: "test"
            s: 4
            o: 4
            d: 3
            rpn: 48
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 9 logic lines"
              - "D: test, run by CI"
      repo: "o/r"
      links: 
        - path: "a.test.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!WARNING]\n> **Read this PR closely: elevated risk (48 of 125).**\n> No file stands out. The top score is [`a.test.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.test.ts\"), which changes 9 logic lines and runs in CI.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.test.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.test.ts\") | 4/5 \u00b7 test | 4/5 \u00b7 changes 9 logic lines | 3/5 \u00b7 runs in CI | 48 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: An elevated docs file does not stand out
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "elevated"
        risk: 48
        band: "elevated"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.md"
            surface: "docs"
            s: 4
            o: 4
            d: 3
            rpn: 48
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: docs"
              - "D: docs"
      repo: "o/r"
      links: 
        - path: "a.md"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!WARNING]\n> **Read this PR closely: elevated risk (48 of 125).**\n> No file stands out. The top score is [`a.md`](https://github.com/o/r/pull/7/files#diff-0 \"a.md\"), which is a docs file and is only docs.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.md`](https://github.com/o/r/pull/7/files#diff-0 \"a.md\") | 4/5 \u00b7 docs | 4/5 \u00b7 is a docs file | 3/5 \u00b7 is only docs | 48 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Failed checks list each rule once
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "invalid"
        risk: 0
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: 
          - "effect-none"
          - "pr-title"
          - "effect-none"
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Fix the failed checks first.**\n> 3 checks fail (`effect-none` and `pr-title`), so the PR has no score yet. The risk scan comment lists each failure."
      """

  Scenario: One failed check
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "invalid"
        risk: 0
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: 
          - "pr-title"
        homogeneity: []
        atomicity: []
        units: []
      repo: "o/r"
      links: []
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Fix the failed checks first.**\n> 1 check fails (`pr-title`), so the PR has no score yet. The risk scan comment lists each failure."
      """

  Scenario: A split names each broken rule and its plan
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "split"
        risk: 30
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: 
          - "H1"
          - "H2"
          - "H3"
          - "H4"
          - "H9"
        split-groups: 3
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Split this PR before review.**\n> It can't be reviewed as one PR because it mixes more than one Effect, its riskiest part is buried in other changes, it mixes schema changes with other changes, it changes a contract and the files that use it and it fails the H9 rule. The risk scan comment gives a plan for 3 PRs.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A split of one rule with a plan of one PR
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "split"
        risk: 30
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: 
          - "H1"
        split-groups: 1
        atomicity: []
        units: []
      repo: "o/r"
      links: []
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Split this PR before review.**\n> It can't be reviewed as one PR because it mixes more than one Effect. The risk scan comment gives a plan for 1 PR."
      """

  Scenario: A split with no plan
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "split"
        risk: 30
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: 
          - "H3"
        atomicity: []
        units: []
      repo: "o/r"
      links: []
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Split this PR before review.**\n> It can't be reviewed as one PR because it mixes schema changes with other changes."
      """

  Scenario: A blocked verdict says which atomicity checks fail
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "blocked"
        risk: 40
        band: "elevated"
        overrides: 
          - "S5_min_elevated"
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: 
          - "builds-alone"
          - "no-hidden-dependencies"
          - "safe-deploy-order"
          - "safe-consumers"
          - "flag-flips-last"
          - "new-check"
        units: 
          - path: "a.ts"
            surface: "code"
            s: 5
            o: 2
            d: 4
            rpn: 40
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Don't merge this PR yet: blocked (40 of 125).**\n> Start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"): it changes 12 logic lines and has 80% test coverage. It is blocked because the tests do not pass, it depends on another open PR, its changes are not safe to deploy in this order, it removes something that other files still use, it flips a flag before the flag's code is on main and the new-check check fails.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 5/5 \u00b7 product code | 2/5 \u00b7 changes 12 logic lines | 4/5 \u00b7 has 80% test coverage | 40 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A blocked verdict with one failed atomicity check
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "blocked"
        risk: 90
        band: "blocked"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: 
          - "safe-consumers"
        units: 
          - path: "a.ts"
            surface: "code"
            s: 5
            o: 3
            d: 5
            rpn: 75
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Don't merge this PR yet: blocked (90 of 125).**\n> Start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"): it changes 12 logic lines and has 80% test coverage. It is blocked because it removes something that other files still use.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 5/5 \u00b7 product code | 3/5 \u00b7 changes 12 logic lines | 5/5 \u00b7 has 80% test coverage | 75 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A verdict above its band with no override says nothing more
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "elevated"
        risk: 20
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 5
            o: 2
            d: 2
            rpn: 20
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!WARNING]\n> **Read this PR closely: elevated risk (20 of 125).**\n> Start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"): it changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 5/5 \u00b7 product code | 2/5 \u00b7 changes 12 logic lines | 2/5 \u00b7 has 80% test coverage | 20 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: An override raises the verdict above its band
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "elevated"
        risk: 20
        band: "review"
        overrides: 
          - "S5_min_elevated"
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 5
            o: 2
            d: 2
            rpn: 20
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!WARNING]\n> **Read this PR closely: elevated risk (20 of 125).**\n> Start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"): it changes 12 logic lines and has 80% test coverage. The `S5_min_elevated` override raises it from review.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 5/5 \u00b7 product code | 2/5 \u00b7 changes 12 logic lines | 2/5 \u00b7 has 80% test coverage | 20 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Two overrides raise the verdict
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "elevated"
        risk: 20
        band: "review"
        overrides: 
          - "S4_min_review"
          - "S5_min_elevated"
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 5
            o: 2
            d: 2
            rpn: 20
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!WARNING]\n> **Read this PR closely: elevated risk (20 of 125).**\n> Start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"): it changes 12 logic lines and has 80% test coverage. The `S4_min_review` and `S5_min_elevated` overrides raise it from review.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 5/5 \u00b7 product code | 2/5 \u00b7 changes 12 logic lines | 2/5 \u00b7 has 80% test coverage | 20 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: An override that leaves the band says nothing
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 20
        band: "review"
        overrides: 
          - "S4_min_review"
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 4
            o: 1
            d: 5
            rpn: 20
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (20 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 4/5 \u00b7 product code | 1/5 \u00b7 changes 12 logic lines | 5/5 \u00b7 has 80% test coverage | 20 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A missing Rollback and shadow mode
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "elevated"
        risk: 60
        band: "elevated"
        overrides: []
        rollback-missing: true
        shadow: true
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 5
            o: 4
            d: 3
            rpn: 60
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!WARNING]\n> **Read this PR closely: elevated risk (60 of 125).**\n> Start at [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"): it changes 12 logic lines and has 80% test coverage.\n> Add a `## Rollback` section to the description before merge.\n> _Shadow mode: this verdict is not enforced yet._\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 5/5 \u00b7 product code | 4/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 60 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: The fold shows the three riskiest files, then by path
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "d.ts"
            surface: "code"
            s: 1
            o: 3
            d: 3
            rpn: 9
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
          - path: "c.ts"
            surface: "code"
            s: 3
            o: 3
            d: 3
            rpn: 27
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
          - path: "b.ts"
            surface: "code"
            s: 3
            o: 3
            d: 3
            rpn: 27
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "d.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
        - path: "c.ts"
          url: "https://github.com/o/r/pull/7/files#diff-1"
        - path: "b.ts"
          url: "https://github.com/o/r/pull/7/files#diff-2"
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-3"
      bands: 
        auto: 
          low: 1
          high: 9
        review: 
          low: 10
          high: 39
        elevated: 
          low: 40
          high: 79
        blocked: 
          low: 80
          high: 125
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`b.ts`](https://github.com/o/r/pull/7/files#diff-2 \"b.ts\"), which changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`b.ts`](https://github.com/o/r/pull/7/files#diff-2 \"b.ts\") | 3/5 \u00b7 product code | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 27 |\n| [`c.ts`](https://github.com/o/r/pull/7/files#diff-1 \"c.ts\") | 3/5 \u00b7 product code | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 27 |\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-3 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\nBands: auto 1\u20139 (safe to skim) \u00b7 **review 10\u201339 (normal review)** \u00b7 elevated 40\u201379 (read closely) \u00b7 blocked 80\u2013125 (don't merge)\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A file that cannot be undone and a pipe in a reason
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "elevated"
        risk: 45
        band: "elevated"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "infra/main.tf"
            surface: "build"
            s: 5
            o: 3
            d: 3
            rpn: 45
            reversible: false
            reasons: 
              - "S: tier 3"
              - "O: concurrency pattern a|b"
              - "D: coverage 50%"
      repo: "o/r"
      links: 
        - path: "infra/main.tf"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!WARNING]\n> **Read this PR closely: elevated risk (45 of 125).**\n> Start at [`main.tf`](https://github.com/o/r/pull/7/files#diff-0 \"infra/main.tf\"): it matches the concurrency pattern `a|b` and has 50% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`main.tf`](https://github.com/o/r/pull/7/files#diff-0 \"infra/main.tf\") | 5/5 \u00b7 build or CI, can't be undone | 3/5 \u00b7 matches the concurrency pattern `a\\|b` | 3/5 \u00b7 has 50% test coverage | 45 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A lockfile is scored with its manifest
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "package-lock.json"
            surface: "deps"
            s: 3
            o: 2
            d: 2
            rpn: 12
            reversible: true
            reasons: 
              - "S, O, D: scored with package.json"
      repo: "o/r"
      links: 
        - path: "package-lock.json"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`package-lock.json`](https://github.com/o/r/pull/7/files#diff-0 \"package-lock.json\"), which is scored with its manifest and is scored with its manifest.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`package-lock.json`](https://github.com/o/r/pull/7/files#diff-0 \"package-lock.json\") | 3/5 \u00b7 lockfile | 2/5 \u00b7 is scored with its manifest | 2/5 \u00b7 is scored with its manifest | 12 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A lockfile names its manifest in each reason
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "go.sum"
            surface: "deps"
            s: 3
            o: 2
            d: 2
            rpn: 12
            reversible: true
            reasons: 
              - "S: tier 3"
              - "S, O, D: scored with go.mod"
      repo: "o/r"
      links: 
        - path: "go.sum"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`go.sum`](https://github.com/o/r/pull/7/files#diff-0 \"go.sum\"), which is scored with its manifest and is scored with its manifest.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`go.sum`](https://github.com/o/r/pull/7/files#diff-0 \"go.sum\") | 3/5 \u00b7 lockfile | 2/5 \u00b7 is scored with its manifest | 2/5 \u00b7 is scored with its manifest | 12 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A file with no Occurrence or Detection reason
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 2"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which  and .\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7  | 3/5 \u00b7  | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A link that the shell did not give
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "lost.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: []
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`lost.ts`]( \"lost.ts\"), which changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`lost.ts`]( \"lost.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: A file at the root of the repository
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "main.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "main.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`main.ts`](https://github.com/o/r/pull/7/files#diff-0 \"main.ts\"), which changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`main.ts`](https://github.com/o/r/pull/7/files#diff-0 \"main.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for none, mechanical
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: none, mechanical"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes no behavior, and a tool checked it and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes no behavior, and a tool checked it | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for none, test-backed
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: none, test-backed"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes no behavior, and tests show it and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes no behavior, and tests show it | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for additive, verified unreachable
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: additive, verified unreachable"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which only adds code that nothing calls yet and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 only adds code that nothing calls yet | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for dependency changes
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: dependency changes"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes dependencies and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes dependencies | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for lockfile without its manifest
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: lockfile without its manifest"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes a lockfile without its manifest and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes a lockfile without its manifest | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for modify, 1 logic lines
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 1 logic lines"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 1 logic line and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 1 logic line | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for additive (unverified), 1234 logic lines
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: additive (unverified), 1234 logic lines"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which adds 1,234 logic lines, and its Effect is not proven and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 adds 1,234 logic lines, and its Effect is not proven | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for remove, 3 logic lines
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: remove, 3 logic lines"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which removes 3 logic lines and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 removes 3 logic lines | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for none, 2 logic lines
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: none, 2 logic lines"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which touches 2 logic lines and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 touches 2 logic lines | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for weird, 5 logic lines
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: weird, 5 logic lines"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which weird 5 logic lines and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 weird 5 logic lines | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for complexity +1
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: complexity +1"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which adds 1 branch to the logic and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 adds 1 branch to the logic | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for complexity +12
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: complexity +12"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which adds 12 branches to the logic and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 adds 12 branches to the logic | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for hotspot, 1 incident
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: hotspot, 1 incident"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which is a hotspot, with 1 past incident and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 is a hotspot, with 1 past incident | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for hotspot, 3 incidents
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: hotspot, 3 incidents"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which is a hotspot, with 3 past incidents and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 is a hotspot, with 3 past incidents | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for concurrency pattern Mutex|Lock
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: concurrency pattern Mutex|Lock"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which matches the concurrency pattern `Mutex|Lock` and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 matches the concurrency pattern `Mutex\\|Lock` | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for no risk signal
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: no risk signal"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which shows no risk signal and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 shows no risk signal | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for docs
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: docs"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which is a docs file and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 is a docs file | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for test
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: test"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which is a test file and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 is a test file | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance of a bug for something new
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: something new"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which something new and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 something new | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for docs
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: docs"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and is only docs.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 is only docs | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for none, mechanical check
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: none, mechanical check"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and passes the no-change check.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 passes the no-change check | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for full coverage behind a default-off flag
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: full coverage behind a default-off flag"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and has full test coverage behind an off flag.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 has full test coverage behind an off flag | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for test, run by CI
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: test, run by CI"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and runs in CI.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 runs in CI | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for build, run by CI
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: build, run by CI"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and runs in CI.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 runs in CI | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for instruction, read by agents with no test signal
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: instruction, read by agents with no test signal"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and steers agents, and no test checks it.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 steers agents, and no test checks it | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for risk map validates and the suite passes
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: risk map validates and the suite passes"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and validates, and the tests pass.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 validates, and the tests pass | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for risk map fails validation or the suite
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: risk map fails validation or the suite"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and fails validation or the tests.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 fails validation or the tests | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for flag registry values only
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: flag registry values only"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and changes only flag values.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 changes only flag values | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for deps, suite not passing
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: deps, suite not passing"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and comes with failing tests.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 comes with failing tests | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for deps, canary
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: deps, canary"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and is a canary dependency.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 is a canary dependency | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for deps, suite passes
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: deps, suite passes"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and passes the tests.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 passes the tests | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for schema, migration checks pass
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: schema, migration checks pass"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and passes the migration checks.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 passes the migration checks | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for schema, migration checks fail
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: schema, migration checks fail"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and fails the migration checks.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 fails the migration checks | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for schema, no migration checker configured
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: schema, no migration checker configured"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and has no migration check.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 has no migration check | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for workflow, runs on this pull request
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: workflow, runs on this pull request"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and runs on this PR.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 runs on this PR | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for loaded by tested code, suite passes
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: loaded by tested code, suite passes"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and is loaded by tested code, and the tests pass.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 is loaded by tested code, and the tests pass | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for loaded by tested code, suite not passing
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: loaded by tested code, suite not passing"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and is loaded by tested code, and the tests fail.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 is loaded by tested code, and the tests fail | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for no coverage data
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: no coverage data"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and has no test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 has no test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for not executable, no test signal
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: not executable, no test signal"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and has nothing that tests it.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 has nothing that tests it | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for coverage 0%
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: coverage 0%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and has no test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 has no test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for coverage 0%, no logic lines
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: coverage 0%, no logic lines"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and has no test coverage and no logic.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 has no test coverage and no logic | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for coverage 85%
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: coverage 85%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and has 85% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 has 85% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for coverage 100% with rollout control
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: coverage 100% with rollout control"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and has 100% test coverage, behind a rollout control.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 has 100% test coverage, behind a rollout control | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Chance we miss it for a reason the scan just learned
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "review"
        risk: 18
        band: "review"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "code"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: modify, 2 logic lines"
              - "D: a reason the scan just learned"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!NOTE]\n> **Give this PR a normal review: moderate risk (18 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 2 logic lines and a reason the scan just learned.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 product code | 3/5 \u00b7 changes 2 logic lines | 3/5 \u00b7 a reason the scan just learned | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Each band in the legend, with auto in bold
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "auto"
        risk: 4
        band: "auto"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "test"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      bands: 
        auto: 
          low: 1
          high: 9
        review: 
          low: 10
          high: 39
        elevated: 
          low: 40
          high: 79
        blocked: 
          low: 80
          high: 125
      """
    Then the output is "result":
      """
      "> [!TIP]\n> **Safe to skim: low risk (4 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 test | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\nBands: **auto 1\u20139 (safe to skim)** \u00b7 review 10\u201339 (normal review) \u00b7 elevated 40\u201379 (read closely) \u00b7 blocked 80\u2013125 (don't merge)\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Each band in the legend, with elevated in bold
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "elevated"
        risk: 50
        band: "elevated"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "test"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      bands: 
        auto: 
          low: 1
          high: 9
        review: 
          low: 10
          high: 39
        elevated: 
          low: 40
          high: 79
        blocked: 
          low: 80
          high: 125
      """
    Then the output is "result":
      """
      "> [!WARNING]\n> **Read this PR closely: elevated risk (50 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 test | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\nBands: auto 1\u20139 (safe to skim) \u00b7 review 10\u201339 (normal review) \u00b7 **elevated 40\u201379 (read closely)** \u00b7 blocked 80\u2013125 (don't merge)\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: Each band in the legend, with blocked in bold
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "blocked"
        risk: 90
        band: "blocked"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.ts"
            surface: "test"
            s: 2
            o: 3
            d: 3
            rpn: 18
            reversible: true
            reasons: 
              - "S: tier 2"
              - "O: modify, 12 logic lines"
              - "D: coverage 80%"
      repo: "o/r"
      links: 
        - path: "a.ts"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      bands: 
        auto: 
          low: 1
          high: 9
        review: 
          low: 10
          high: 39
        elevated: 
          low: 40
          high: 79
        blocked: 
          low: 80
          high: 125
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Don't merge this PR yet: blocked (90 of 125).**\n> No file stands out. The top score is [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\"), which changes 12 logic lines and has 80% test coverage.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.ts`](https://github.com/o/r/pull/7/files#diff-0 \"a.ts\") | 2/5 \u00b7 test | 3/5 \u00b7 changes 12 logic lines | 3/5 \u00b7 has 80% test coverage | 18 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\nBands: auto 1\u20139 (safe to skim) \u00b7 review 10\u201339 (normal review) \u00b7 elevated 40\u201379 (read closely) \u00b7 **blocked 80\u2013125 (don't merge)**\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: The headline of a auto verdict
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "auto"
        risk: 1
        band: "auto"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.md"
            surface: "docs"
            s: 1
            o: 1
            d: 1
            rpn: 1
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: docs"
              - "D: docs"
      repo: "o/r"
      links: 
        - path: "a.md"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!TIP]\n> **Safe to skim: low risk (1 of 125).**\n> No file stands out. The top score is [`a.md`](https://github.com/o/r/pull/7/files#diff-0 \"a.md\"), which is a docs file and is only docs.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.md`](https://github.com/o/r/pull/7/files#diff-0 \"a.md\") | 1/5 \u00b7 docs | 1/5 \u00b7 is a docs file | 1/5 \u00b7 is only docs | 1 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: The headline of a elevated verdict
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "elevated"
        risk: 41
        band: "elevated"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.md"
            surface: "docs"
            s: 1
            o: 1
            d: 1
            rpn: 1
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: docs"
              - "D: docs"
      repo: "o/r"
      links: 
        - path: "a.md"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!WARNING]\n> **Read this PR closely: elevated risk (41 of 125).**\n> No file stands out. The top score is [`a.md`](https://github.com/o/r/pull/7/files#diff-0 \"a.md\"), which is a docs file and is only docs.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.md`](https://github.com/o/r/pull/7/files#diff-0 \"a.md\") | 1/5 \u00b7 docs | 1/5 \u00b7 is a docs file | 1/5 \u00b7 is only docs | 1 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """

  Scenario: The headline of a blocked verdict
    When I run "urn:urn-smith-tools:pr-summary:operation:risk-callout" with:
      """
      risk: 
        verdict: "blocked"
        risk: 81
        band: "blocked"
        overrides: []
        rollback-missing: false
        shadow: false
        failed-rules: []
        homogeneity: []
        atomicity: []
        units: 
          - path: "a.md"
            surface: "docs"
            s: 1
            o: 1
            d: 1
            rpn: 1
            reversible: true
            reasons: 
              - "S: tier 3"
              - "O: docs"
              - "D: docs"
      repo: "o/r"
      links: 
        - path: "a.md"
          url: "https://github.com/o/r/pull/7/files#diff-0"
      """
    Then the output is "result":
      """
      "> [!CAUTION]\n> **Don't merge this PR yet: blocked (81 of 125).**\n> No file stands out. The top score is [`a.md`](https://github.com/o/r/pull/7/files#diff-0 \"a.md\"), which is a docs file and is only docs.\n\n<details><summary>Why this score</summary>\n\n| File | Impact if wrong | Chance of a bug | Chance we miss it | Score |\n|---|---|---|---|--:|\n| [`a.md`](https://github.com/o/r/pull/7/files#diff-0 \"a.md\") | 1/5 \u00b7 docs | 1/5 \u00b7 is a docs file | 1/5 \u00b7 is only docs | 1 |\n\nEach file scores impact \u00d7 chance of a bug \u00d7 chance we miss it, from 1 to 125, and the PR takes its highest file score.\n\n[How the risk scan works](https://github.com/o/r/blob/main/knowledge/risk-scan.md)\n\n</details>"
      """
