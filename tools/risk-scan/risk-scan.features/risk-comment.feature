Feature: risk-comment
  The Markdown comment of a scan, with its verdict line, shadow note, failed checks, split plan, atomicity, missing Rollback, unmatched paths and the ten riskiest files
  Tells the author of a pull request its risk and what to fix

  Scenario: A quiet report shows the verdict and the files
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "review"
      risk: 18
      band: "review"
      overrides: []
      shadow: false
      failures: []
      atomicity: []
      rollback-missing: false
      unmatched: []
      units: 
        - path: "b.ts"
          s: 2
          o: 3
          d: 3
          rpn: 18
          reasons: 
            - "S: tier 2"
        - path: "a.ts"
          s: 2
          o: 3
          d: 3
          rpn: 18
          reasons: 
            - "D: a | b"
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `review`** \u00b7 score 18 \u00b7 band `review`\n\n| Path | S | O | D | RPN | Why |\n|---|--:|--:|--:|--:|---|\n| `a.ts` | 2 | 3 | 3 | 18 | D: a \\| b |\n| `b.ts` | 2 | 3 | 3 | 18 | S: tier 2 |\n"
      """

  Scenario: A report with no file has no table
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "review"
      risk: 18
      band: "review"
      overrides: []
      shadow: false
      failures: []
      atomicity: []
      rollback-missing: false
      unmatched: []
      units: []
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `review`** \u00b7 score 18 \u00b7 band `review`\n"
      """

  Scenario: Overrides follow the band
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "review"
      risk: 18
      band: "review"
      overrides: 
        - "S4_min_review"
        - "S5_min_elevated"
      shadow: false
      failures: []
      atomicity: []
      rollback-missing: false
      unmatched: []
      units: []
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `review`** \u00b7 score 18 \u00b7 band `review` \u00b7 overrides `S4_min_review`, `S5_min_elevated`\n"
      """

  Scenario: Shadow mode adds a note
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "review"
      risk: 18
      band: "review"
      overrides: []
      shadow: true
      failures: []
      atomicity: []
      rollback-missing: false
      unmatched: []
      units: []
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `review`** \u00b7 score 18 \u00b7 band `review`\n\n> [!NOTE]\n> Shadow mode: this verdict is reported but not enforced.\n"
      """

  Scenario: Failed checks with and without a commit and a path
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "invalid"
      risk: 18
      band: "review"
      overrides: []
      shadow: false
      failures: 
        - rule: "trailer-effect-required"
          message: "no Effect"
          commit: "0123456789"
          path: "a.ts"
        - rule: "pr-title"
          message: "bad title"
        - rule: "effect-none"
          message: "needs tests"
          path: "b.ts"
        - rule: "lint"
          message: "body"
          commit: "fedcba98"
      atomicity: []
      rollback-missing: false
      unmatched: []
      units: []
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `invalid`** \u00b7 score 18 \u00b7 band `review`\n\n**Failed checks**\n\n- `trailer-effect-required` `0123456` `a.ts`: no Effect\n- `pr-title`: bad title\n- `effect-none` `b.ts`: needs tests\n- `lint` `fedcba9`: body\n"
      """

  Scenario: A split lists each group and the commands
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "split"
      risk: 18
      band: "review"
      overrides: []
      shadow: false
      failures: []
      split: 
        failed: 
          - "H1"
          - "H3"
        plan: 
          strategy: "cherry-pick"
          groups: 
            - step: "prepare"
              effect: "none"
              risk: 1
              band: "auto"
              paths: 
                - "a.md"
              commits: []
            - step: "modify"
              effect: "modify"
              risk: 18
              band: "review"
              paths: 
                - "a.ts"
                - "b.ts"
              commits: []
          manual: 
            - "abcdef0123"
          commands: 
            - "git switch -c split-1 main"
      atomicity: []
      rollback-missing: false
      unmatched: []
      units: []
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `split`** \u00b7 score 18 \u00b7 band `review`\n\n**Split required** (H1, H3), strategy `cherry-pick`\n\n1. `prepare` \u00b7 Effect `none` \u00b7 risk 1 (`auto`) \u00b7 1 file\n2. `modify` \u00b7 Effect `modify` \u00b7 risk 18 (`review`) \u00b7 2 files\n\nCommits to split by hand: `abcdef0`\n\n```sh\ngit switch -c split-1 main\n```\n"
      """

  Scenario: A split with no commit to split by hand
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "split"
      risk: 18
      band: "review"
      overrides: []
      shadow: false
      failures: []
      split: 
        failed: 
          - "H2"
        plan: 
          strategy: "file-level"
          groups: 
            - step: "prepare"
              effect: "none"
              risk: 1
              band: "auto"
              paths: 
                - "a.md"
              commits: []
            - step: "modify"
              effect: "modify"
              risk: 18
              band: "review"
              paths: 
                - "a.ts"
                - "b.ts"
              commits: []
          manual: []
          commands: 
            - "git switch -c split/1-prepare base"
            - "git commit"
      atomicity: []
      rollback-missing: false
      unmatched: []
      units: []
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `split`** \u00b7 score 18 \u00b7 band `review`\n\n**Split required** (H2), strategy `file-level`\n\n1. `prepare` \u00b7 Effect `none` \u00b7 risk 1 (`auto`) \u00b7 1 file\n2. `modify` \u00b7 Effect `modify` \u00b7 risk 18 (`review`) \u00b7 2 files\n\n```sh\ngit switch -c split/1-prepare base\ngit commit\n```\n"
      """

  Scenario: Failed atomicity checks
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "blocked"
      risk: 18
      band: "review"
      overrides: []
      shadow: false
      failures: []
      atomicity: 
        - "builds-alone"
        - "flag-flips-last"
      rollback-missing: false
      unmatched: []
      units: []
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `blocked`** \u00b7 score 18 \u00b7 band `review`\n\n**Atomicity failed:** `builds-alone`, `flag-flips-last`\n"
      """

  Scenario: A missing Rollback
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "review"
      risk: 18
      band: "elevated"
      overrides: []
      shadow: false
      failures: []
      atomicity: []
      rollback-missing: true
      unmatched: []
      units: []
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `review`** \u00b7 score 18 \u00b7 band `elevated`\n\n**Missing:** an elevated PR needs a `## Rollback` section in its description.\n"
      """

  Scenario: Paths that the risk map lacks
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "review"
      risk: 18
      band: "review"
      overrides: []
      shadow: false
      failures: []
      atomicity: []
      rollback-missing: false
      unmatched: 
        - "x.bin"
        - "y.dat"
      units: []
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `review`** \u00b7 score 18 \u00b7 band `review`\n\n**Not in the risk map** (scored as `code`, tier 3): `x.bin`, `y.dat`\n"
      """

  Scenario: The riskiest files first, then by path
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "review"
      risk: 18
      band: "review"
      overrides: []
      shadow: false
      failures: []
      atomicity: []
      rollback-missing: false
      unmatched: []
      units: 
        - path: "c.ts"
          s: 1
          o: 1
          d: 1
          rpn: 1
          reasons: 
            - "S: tier 2"
        - path: "b.ts"
          s: 5
          o: 4
          d: 4
          rpn: 80
          reasons: 
            - "S: tier 2"
        - path: "a.ts"
          s: 5
          o: 4
          d: 4
          rpn: 80
          reasons: 
            - "S: tier 2"
        - path: "d.ts"
          s: 3
          o: 3
          d: 3
          rpn: 27
          reasons: 
            - "S: tier 2"
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `review`** \u00b7 score 18 \u00b7 band `review`\n\n| Path | S | O | D | RPN | Why |\n|---|--:|--:|--:|--:|---|\n| `a.ts` | 5 | 4 | 4 | 80 | S: tier 2 |\n| `b.ts` | 5 | 4 | 4 | 80 | S: tier 2 |\n| `d.ts` | 3 | 3 | 3 | 27 | S: tier 2 |\n| `c.ts` | 1 | 1 | 1 | 1 | S: tier 2 |\n"
      """

  Scenario: Only the ten riskiest files
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "review"
      risk: 18
      band: "review"
      overrides: []
      shadow: false
      failures: []
      atomicity: []
      rollback-missing: false
      unmatched: []
      units: 
        - path: "f00.ts"
          s: 1
          o: 1
          d: 1
          rpn: 1
          reasons: 
            - "D: 0"
        - path: "f01.ts"
          s: 2
          o: 1
          d: 1
          rpn: 2
          reasons: 
            - "D: 1"
        - path: "f02.ts"
          s: 3
          o: 1
          d: 1
          rpn: 3
          reasons: 
            - "D: 2"
        - path: "f03.ts"
          s: 4
          o: 1
          d: 1
          rpn: 4
          reasons: 
            - "D: 3"
        - path: "f04.ts"
          s: 5
          o: 1
          d: 1
          rpn: 5
          reasons: 
            - "D: 4"
        - path: "f05.ts"
          s: 1
          o: 2
          d: 1
          rpn: 2
          reasons: 
            - "D: 5"
        - path: "f06.ts"
          s: 2
          o: 2
          d: 1
          rpn: 4
          reasons: 
            - "D: 6"
        - path: "f07.ts"
          s: 3
          o: 2
          d: 1
          rpn: 6
          reasons: 
            - "D: 7"
        - path: "f08.ts"
          s: 4
          o: 2
          d: 1
          rpn: 8
          reasons: 
            - "D: 8"
        - path: "f09.ts"
          s: 5
          o: 2
          d: 1
          rpn: 10
          reasons: 
            - "D: 9"
        - path: "f10.ts"
          s: 1
          o: 3
          d: 1
          rpn: 3
          reasons: 
            - "D: 10"
        - path: "f11.ts"
          s: 2
          o: 3
          d: 1
          rpn: 6
          reasons: 
            - "D: 11"
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `review`** \u00b7 score 18 \u00b7 band `review`\n\n| Path | S | O | D | RPN | Why |\n|---|--:|--:|--:|--:|---|\n| `f09.ts` | 5 | 2 | 1 | 10 | D: 9 |\n| `f08.ts` | 4 | 2 | 1 | 8 | D: 8 |\n| `f07.ts` | 3 | 2 | 1 | 6 | D: 7 |\n| `f11.ts` | 2 | 3 | 1 | 6 | D: 11 |\n| `f04.ts` | 5 | 1 | 1 | 5 | D: 4 |\n| `f03.ts` | 4 | 1 | 1 | 4 | D: 3 |\n| `f06.ts` | 2 | 2 | 1 | 4 | D: 6 |\n| `f02.ts` | 3 | 1 | 1 | 3 | D: 2 |\n| `f10.ts` | 1 | 3 | 1 | 3 | D: 10 |\n| `f01.ts` | 2 | 1 | 1 | 2 | D: 1 |\n"
      """

  Scenario: Every reason of a file, with each pipe escaped
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "review"
      risk: 18
      band: "review"
      overrides: []
      shadow: false
      failures: []
      atomicity: []
      rollback-missing: false
      unmatched: []
      units: 
        - path: "a.ts"
          s: 2
          o: 3
          d: 3
          rpn: 18
          reasons: 
            - "S: tier 2"
            - "O: a|b|c"
            - "D: coverage 90%"
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `review`** \u00b7 score 18 \u00b7 band `review`\n\n| Path | S | O | D | RPN | Why |\n|---|--:|--:|--:|--:|---|\n| `a.ts` | 2 | 3 | 3 | 18 | S: tier 2; O: a\\|b\\|c; D: coverage 90% |\n"
      """

  Scenario: Every section in its order
    When I run "urn:urn-smith-tools:risk-scan:operation:risk-comment" with:
      """
      verdict: "split"
      risk: 18
      band: "review"
      overrides: 
        - "S4_min_review"
      shadow: true
      failures: 
        - rule: "x"
          message: "y"
      split: 
        failed: 
          - "H1"
        plan: 
          strategy: "cherry-pick"
          groups: 
            - step: "prepare"
              effect: "none"
              risk: 1
              band: "auto"
              paths: 
                - "a.md"
              commits: []
            - step: "modify"
              effect: "modify"
              risk: 18
              band: "review"
              paths: 
                - "a.ts"
                - "b.ts"
              commits: []
          manual: 
            - "abcdef0123"
          commands: 
            - "git switch -c split-1 main"
      atomicity: 
        - "builds-alone"
      rollback-missing: true
      unmatched: 
        - "z.bin"
      units: 
        - path: "a.ts"
          s: 2
          o: 3
          d: 3
          rpn: 18
          reasons: 
            - "S: tier 2"
      """
    Then the output is "result":
      """
      "<!-- risk-scan -->\n**Risk: `split`** \u00b7 score 18 \u00b7 band `review` \u00b7 overrides `S4_min_review`\n\n> [!NOTE]\n> Shadow mode: this verdict is reported but not enforced.\n\n**Failed checks**\n\n- `x`: y\n\n**Split required** (H1), strategy `cherry-pick`\n\n1. `prepare` \u00b7 Effect `none` \u00b7 risk 1 (`auto`) \u00b7 1 file\n2. `modify` \u00b7 Effect `modify` \u00b7 risk 18 (`review`) \u00b7 2 files\n\nCommits to split by hand: `abcdef0`\n\n```sh\ngit switch -c split-1 main\n```\n\n**Atomicity failed:** `builds-alone`\n\n**Missing:** an elevated PR needs a `## Rollback` section in its description.\n\n**Not in the risk map** (scored as `code`, tier 3): `z.bin`\n\n| Path | S | O | D | RPN | Why |\n|---|--:|--:|--:|--:|---|\n| `a.ts` | 2 | 3 | 3 | 18 | S: tier 2 |\n"
      """
