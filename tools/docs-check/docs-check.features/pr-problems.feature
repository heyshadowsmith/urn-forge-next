Feature: pr-problems
  The drift and decision problems of a pull request, from its commits, its changed docs and the rules of the docs map
  Keeps the docs and the decision records in step with each change

  Scenario: A code change with no doc fails
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/main.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "drift"
        path: "tool/main.ts"
        message: "changed in `abcdef1` with Effect `modify`, but no doc that links it changed; update the doc, or add a `Docs: unchanged` trailer if it is still true"
      """

  Scenario: A doc that links the changed file covers it
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/main.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: 
        - "tool/main.ts"
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A doc that links a folder covers the files in it
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/sub/deep.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: 
        - "tool"
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A doc that links a nested folder covers the files in it
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/sub/deep.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: 
        - "tool/sub"
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A doc that links a sibling folder does not cover
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/sub/deep.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: 
        - "app"
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "drift"
        path: "tool/sub/deep.ts"
        message: "changed in `abcdef1` with Effect `modify`, but no doc that links it changed; update the doc, or add a `Docs: unchanged` trailer if it is still true"
      """

  Scenario: A doc that names the path in code covers it
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/main.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: 
        - "tool/main.ts"
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A deleted doc does not cover a change
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/main.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "drift"
        path: "tool/main.ts"
        message: "changed in `abcdef1` with Effect `modify`, but no doc that links it changed; update the doc, or add a `Docs: unchanged` trailer if it is still true"
      """

  Scenario: Effect none needs no doc
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "none"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/main.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A commit with no Effect still needs a doc
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/main.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "drift"
        path: "tool/main.ts"
        message: "changed in `abcdef1` with Effect `unknown`, but no doc that links it changed; update the doc, or add a `Docs: unchanged` trailer if it is still true"
      """

  Scenario: Docs unchanged needs no doc
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: true
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/main.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A path is reported once across commits
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
        - sha: "1234567abcdef"
          effect: "additive"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "tool/main.ts"
            - sha: "1234567abcdef"
              paths: 
                - "tool/main.ts"
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
            - sha: "1234567abcdef"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
        - sha: "1234567abcdef"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "drift"
        path: "tool/main.ts"
        message: "changed in `abcdef1` with Effect `modify`, but no doc that links it changed; update the doc, or add a `Docs: unchanged` trailer if it is still true"
      """

  Scenario: Markdown under a drift path is not a change to cover
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A drift rule with docs needs a change under them
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "app/x.ts"
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "drift"
        path: "app/x.ts"
        message: "changed in `abcdef1` with Effect `modify`, but no doc under `/guide/**` changed; update the doc, or add a `Docs: unchanged` trailer if it is still true"
      """

  Scenario: A change under the docs of a rule covers it
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: true
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "app/x.ts"
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A linking doc does not cover a rule with its own docs
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: 
                - "app/x.ts"
      linked: 
        - "app/x.ts"
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "drift"
        path: "app/x.ts"
        message: "changed in `abcdef1` with Effect `modify`, but no doc under `/guide/**` changed; update the doc, or add a `Docs: unchanged` trailer if it is still true"
      """

  Scenario: A rule file change needs a record
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: 
            - "rules.yml"
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "decision-needed"
        path: "decisions"
        message: "`rules.yml` changed how the repository works, so the PR needs a new or updated decision record in `decisions`, or a `Decision: NNNN` trailer on each commit that follows an existing record"
      """

  Scenario: A rule file change with a new record passes
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
        - "0003"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: 
            - "rules.yml"
      recorded: true
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A deleted record is not a record
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: 
            - "rules.yml"
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "decision-needed"
        path: "decisions"
        message: "`rules.yml` changed how the repository works, so the PR needs a new or updated decision record in `decisions`, or a `Decision: NNNN` trailer on each commit that follows an existing record"
      """

  Scenario: A README in the records folder is not a record
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: 
            - "rules.yml"
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "decision-needed"
        path: "decisions"
        message: "`rules.yml` changed how the repository works, so the PR needs a new or updated decision record in `decisions`, or a `Decision: NNNN` trailer on each commit that follows an existing record"
      """

  Scenario: A commit that follows a record needs no new record
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: 
            - "0001"
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: 
            - "rules.yml"
      recorded: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A trailer that names a missing record fails
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: 
            - "0009"
            - "0001"
        - sha: "1234567abcdef"
          effect: "modify"
          docs-unchanged: false
          decisions: 
            - "0009"
            - "0004"
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
            - sha: "1234567abcdef"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
            - sha: "1234567abcdef"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: 
            - "rules.yml"
        - sha: "1234567abcdef"
          paths: []
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "decision-needed"
        path: "decisions"
        message: "a `Decision: 0004` trailer names a record that does not exist in `decisions`"
      - rule: "decision-needed"
        path: "decisions"
        message: "a `Decision: 0009` trailer names a record that does not exist in `decisions`"
      """

  Scenario: Effect none on a rule file needs no record
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "none"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: 
            - "rules.yml"
      recorded: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Each triggered path is named once, in order
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
        - sha: "1234567abcdef"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
            - sha: "1234567abcdef"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
            - sha: "1234567abcdef"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: 
            - "rules.yml"
        - sha: "1234567abcdef"
          paths: 
            - "rules.yml"
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "decision-needed"
        path: "decisions"
        message: "`rules.yml` changed how the repository works, so the PR needs a new or updated decision record in `decisions`, or a `Decision: NNNN` trailer on each commit that follows an existing record"
      """

  Scenario: Triggered paths are sorted
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: 
        - sha: "abcdef1234567"
          effect: "modify"
          docs-unchanged: false
          decisions: []
        - sha: "1234567abcdef"
          effect: "modify"
          docs-unchanged: false
          decisions: []
      drift: 
        - docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
            - sha: "1234567abcdef"
              paths: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: 
            - sha: "abcdef1234567"
              paths: []
            - sha: "1234567abcdef"
              paths: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: 
        - sha: "abcdef1234567"
          paths: 
            - "z.yml"
        - sha: "1234567abcdef"
          paths: 
            - "rules.yml"
      recorded: false
      """
    Then the output is "result":
      """
      - rule: "decision-needed"
        path: "decisions"
        message: "`rules.yml`, `z.yml` changed how the repository works, so the PR needs a new or updated decision record in `decisions`, or a `Decision: NNNN` trailer on each commit that follows an existing record"
      """

  Scenario: No commits give no problems
    When I run "urn:urn-smith-tools:docs-check:operation:pr-problems" with:
      """
      commits: []
      drift: 
        - docs-changed: false
          matches: []
        - docs: 
            - "/guide/**"
          docs-changed: false
          matches: []
      linked: []
      records: 
        - "0001"
        - "0002"
      decisions-dir: "decisions"
      triggered: []
      recorded: false
      """
    Then the output is "result":
      """
      []
      """
