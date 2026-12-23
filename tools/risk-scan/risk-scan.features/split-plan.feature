Feature: split-plan
  Groups the files by rollout step, band and Effect, places each test, docs file and lockfile with the code it names, and writes the git commands of each group
  Shows how to split a pull request into parts that are each safe to merge

  Scenario: No file
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: []
      commits: []
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: []
      manual: []
      commands: []
      """

  Scenario: A rename and a fix in separate commits split by cherry-pick
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "src/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
      commits: 
        - sha: "c1"
          paths: 
            - "src/a.ts"
        - sha: "c2"
          paths: 
            - "src/b.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "src/a.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "src/b.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-prepare"
        - "git cherry-pick c2"
      """

  Scenario: The same changes in one commit split file by file
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "src/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
      commits: 
        - sha: "c1"
          paths: 
            - "src/a.ts"
            - "src/b.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "file-level"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "src/a.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "src/b.ts"
          commits: 
            - "c1"
      manual: 
        - "c1"
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git checkout head9 -- src/a.ts"
        - "git commit"
        - "git switch -c split/2-modify split/1-prepare"
        - "git checkout head9 -- src/b.ts"
        - "git commit"
      """

  Scenario: Each step in its order
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "x.ts"
          effect: "remove"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "y.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "flags.yaml"
          effect: "modify"
          surface: "config"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "z.ts"
          effect: "additive"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "m.sql"
          effect: "additive"
          surface: "schema"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "n.ts"
          effect: "none"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
      commits: 
        - sha: "c0"
          paths: 
            - "x.ts"
        - sha: "c1"
          paths: 
            - "y.ts"
        - sha: "c2"
          paths: 
            - "flags.yaml"
        - sha: "c3"
          paths: 
            - "z.ts"
        - sha: "c4"
          paths: 
            - "m.sql"
        - sha: "c5"
          paths: 
            - "n.ts"
      merge-base: "base0"
      head: "head9"
      flips: "flags.yaml"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 27
          band: "review"
          paths: 
            - "n.ts"
          commits: 
            - "c5"
        - step: "expand-schema"
          effect: "additive"
          risk: 27
          band: "review"
          paths: 
            - "m.sql"
          commits: 
            - "c4"
        - step: "add-dark"
          effect: "additive"
          risk: 27
          band: "review"
          paths: 
            - "z.ts"
          commits: 
            - "c3"
        - step: "flip"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "flags.yaml"
          commits: 
            - "c2"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "y.ts"
          commits: 
            - "c1"
        - step: "contract"
          effect: "remove"
          risk: 27
          band: "review"
          paths: 
            - "x.ts"
          commits: 
            - "c0"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c5"
        - "git switch -c split/2-expand-schema split/1-prepare"
        - "git cherry-pick c4"
        - "git switch -c split/3-add-dark split/2-expand-schema"
        - "git cherry-pick c3"
        - "git switch -c split/4-flip split/3-add-dark"
        - "git cherry-pick c2"
        - "git switch -c split/5-modify split/4-flip"
        - "git cherry-pick c1"
        - "git switch -c split/6-contract split/5-modify"
        - "git cherry-pick c0"
      """

  Scenario: A flip only when the registry flips
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "flags.yaml"
          effect: "modify"
          surface: "config"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "y.ts"
          effect: "modify"
          surface: "code"
          band: "elevated"
          companion: false
          s: 3
          d: 3
          rpn: 45
      commits: 
        - sha: "c1"
          paths: 
            - "flags.yaml"
            - "y.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "file-level"
      groups: 
        - step: "modify"
          effect: "modify"
          risk: 45
          band: "elevated"
          paths: 
            - "y.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "flags.yaml"
          commits: 
            - "c1"
      manual: 
        - "c1"
      commands: 
        - "git switch -c split/1-modify base0"
        - "git checkout head9 -- y.ts"
        - "git commit"
        - "git switch -c split/2-modify split/1-modify"
        - "git checkout head9 -- flags.yaml"
        - "git commit"
      """

  Scenario: Modified files group by band, strictest first
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "a.ts"
          effect: "modify"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "b.ts"
          effect: "modify"
          surface: "code"
          band: "blocked"
          companion: false
          s: 5
          d: 4
          rpn: 80
        - path: "c.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "d.ts"
          effect: "modify"
          surface: "code"
          band: "elevated"
          companion: false
          s: 3
          d: 3
          rpn: 45
      commits: 
        - sha: "c1"
          paths: 
            - "a.ts"
            - "b.ts"
            - "c.ts"
            - "d.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "file-level"
      groups: 
        - step: "modify"
          effect: "modify"
          risk: 80
          band: "blocked"
          paths: 
            - "b.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 45
          band: "elevated"
          paths: 
            - "d.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "c.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 8
          band: "auto"
          paths: 
            - "a.ts"
          commits: 
            - "c1"
      manual: 
        - "c1"
      commands: 
        - "git switch -c split/1-modify base0"
        - "git checkout head9 -- b.ts"
        - "git commit"
        - "git switch -c split/2-modify split/1-modify"
        - "git checkout head9 -- d.ts"
        - "git commit"
        - "git switch -c split/3-modify split/2-modify"
        - "git checkout head9 -- c.ts"
        - "git commit"
        - "git switch -c split/4-modify split/3-modify"
        - "git checkout head9 -- a.ts"
        - "git commit"
      """

  Scenario: Files of one band and step share a group
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "a.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
      commits: 
        - sha: "c1"
          paths: 
            - "b.ts"
        - sha: "c2"
          paths: 
            - "a.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "a.ts"
            - "b.ts"
          commits: 
            - "c1"
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-modify base0"
        - "git cherry-pick c1 c2"
      """

  Scenario: Additive files of any band share a group
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "a.ts"
          effect: "additive"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "b.ts"
          effect: "additive"
          surface: "code"
          band: "blocked"
          companion: false
          s: 3
          d: 3
          rpn: 80
      commits: 
        - sha: "c1"
          paths: 
            - "a.ts"
            - "b.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "add-dark"
          effect: "additive"
          risk: 80
          band: "blocked"
          paths: 
            - "a.ts"
            - "b.ts"
          commits: 
            - "c1"
      manual: []
      commands: 
        - "git switch -c split/1-add-dark base0"
        - "git cherry-pick c1"
      """

  Scenario: Removed code comes before removed schema
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "db/z.sql"
          effect: "remove"
          surface: "schema"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "src/b.ts"
          effect: "remove"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "src/a.ts"
          effect: "remove"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
      commits: 
        - sha: "c1"
          paths: 
            - "db/z.sql"
        - sha: "c2"
          paths: 
            - "src/b.ts"
            - "src/a.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "contract"
          effect: "remove"
          risk: 27
          band: "review"
          paths: 
            - "db/z.sql"
            - "src/a.ts"
            - "src/b.ts"
          commits: 
            - "c1"
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-contract base0"
        - "git cherry-pick c1 c2"
      """

  Scenario: A test joins the code it names
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "src/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "test/b.test.ts"
          effect: "none"
          surface: "test"
          band: "auto"
          companion: true
          s: 1
          d: 2
          rpn: 2
      commits: 
        - sha: "c1"
          paths: 
            - "src/a.ts"
        - sha: "c2"
          paths: 
            - "src/b.ts"
            - "test/b.test.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "src/a.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "src/b.ts"
            - "test/b.test.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-prepare"
        - "git cherry-pick c2"
      """

  Scenario: A test joins code in a group that is not the last
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "src/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "test/a.test.ts"
          effect: "none"
          surface: "test"
          band: "auto"
          companion: true
          s: 1
          d: 2
          rpn: 2
      commits: 
        - sha: "c1"
          paths: 
            - "src/a.ts"
            - "test/a.test.ts"
        - sha: "c2"
          paths: 
            - "src/b.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "src/a.ts"
            - "test/a.test.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "src/b.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-prepare"
        - "git cherry-pick c2"
      """

  Scenario: A lockfile finds its manifest by the whole folder
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "ab/package.json"
          effect: "additive"
          surface: "deps"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "x.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "ab/yarn.lock"
          effect: "none"
          surface: "deps"
          band: "auto"
          companion: true
          s: 1
          d: 1
          rpn: 1
      commits: 
        - sha: "c1"
          paths: 
            - "ab/package.json"
            - "ab/yarn.lock"
        - sha: "c2"
          paths: 
            - "x.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "add-dark"
          effect: "additive"
          risk: 27
          band: "review"
          paths: 
            - "ab/package.json"
            - "ab/yarn.lock"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "x.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-add-dark base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-add-dark"
        - "git cherry-pick c2"
      """

  Scenario: A spec and a test prefix find their code
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "b_spec.ts"
          effect: "none"
          surface: "test"
          band: "auto"
          companion: true
          s: 1
          d: 2
          rpn: 2
        - path: "test-a.ts"
          effect: "none"
          surface: "test"
          band: "auto"
          companion: true
          s: 1
          d: 2
          rpn: 2
      commits: 
        - sha: "c1"
          paths: 
            - "a.ts"
            - "b.ts"
            - "b_spec.ts"
            - "test-a.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "file-level"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "a.ts"
            - "test-a.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "b.ts"
            - "b_spec.ts"
          commits: 
            - "c1"
      manual: 
        - "c1"
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git checkout head9 -- a.ts test-a.ts"
        - "git commit"
        - "git switch -c split/2-modify split/1-prepare"
        - "git checkout head9 -- b.ts b_spec.ts"
        - "git commit"
      """

  Scenario: A test that names no code joins the last group
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "other.test.ts"
          effect: "none"
          surface: "test"
          band: "auto"
          companion: true
          s: 1
          d: 2
          rpn: 2
      commits: 
        - sha: "c1"
          paths: 
            - "a.ts"
        - sha: "c2"
          paths: 
            - "b.ts"
        - sha: "c3"
          paths: 
            - "other.test.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "a.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "b.ts"
            - "other.test.ts"
          commits: 
            - "c2"
            - "c3"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-prepare"
        - "git cherry-pick c2 c3"
      """

  Scenario: A docs file joins the code that it names by path
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "src/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "docs/a.md"
          effect: "none"
          surface: "docs"
          band: "auto"
          companion: true
          s: 1
          d: 1
          rpn: 1
          text: "See src/a.ts"
      commits: 
        - sha: "c1"
          paths: 
            - "src/a.ts"
            - "docs/a.md"
        - sha: "c2"
          paths: 
            - "src/b.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "docs/a.md"
            - "src/a.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "src/b.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-prepare"
        - "git cherry-pick c2"
      """

  Scenario: A docs file joins the code that it names by name
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "src/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "README.md"
          effect: "none"
          surface: "docs"
          band: "auto"
          companion: true
          s: 1
          d: 1
          rpn: 1
          text: "The b module"
      commits: 
        - sha: "c1"
          paths: 
            - "src/a.ts"
        - sha: "c2"
          paths: 
            - "src/b.ts"
            - "README.md"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "src/a.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "README.md"
            - "src/b.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-prepare"
        - "git cherry-pick c2"
      """

  Scenario: A docs file with no text joins the last group
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "src/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "README.md"
          effect: "none"
          surface: "docs"
          band: "auto"
          companion: true
          s: 1
          d: 1
          rpn: 1
      commits: 
        - sha: "c1"
          paths: 
            - "src/a.ts"
        - sha: "c2"
          paths: 
            - "src/b.ts"
            - "README.md"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "src/a.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "README.md"
            - "src/b.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-prepare"
        - "git cherry-pick c2"
      """

  Scenario: A lockfile joins the manifest in its folder
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "app/package.json"
          effect: "additive"
          surface: "deps"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "src/b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "app/package-lock.json"
          effect: "none"
          surface: "deps"
          band: "auto"
          companion: true
          s: 1
          d: 1
          rpn: 1
      commits: 
        - sha: "c1"
          paths: 
            - "app/package.json"
            - "app/package-lock.json"
        - sha: "c2"
          paths: 
            - "src/b.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "add-dark"
          effect: "additive"
          risk: 27
          band: "review"
          paths: 
            - "app/package-lock.json"
            - "app/package.json"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "src/b.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-add-dark base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-add-dark"
        - "git cherry-pick c2"
      """

  Scenario: A lockfile at the root joins the root manifest
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "package.json"
          effect: "additive"
          surface: "deps"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "lib/package.json"
          effect: "none"
          surface: "deps"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "package-lock.json"
          effect: "none"
          surface: "deps"
          band: "auto"
          companion: true
          s: 1
          d: 1
          rpn: 1
      commits: 
        - sha: "c1"
          paths: 
            - "package.json"
            - "lib/package.json"
            - "package-lock.json"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "file-level"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "lib/package.json"
          commits: 
            - "c1"
        - step: "add-dark"
          effect: "additive"
          risk: 27
          band: "review"
          paths: 
            - "package-lock.json"
            - "package.json"
          commits: 
            - "c1"
      manual: 
        - "c1"
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git checkout head9 -- lib/package.json"
        - "git commit"
        - "git switch -c split/2-add-dark split/1-prepare"
        - "git checkout head9 -- package-lock.json package.json"
        - "git commit"
      """

  Scenario: A lockfile whose manifest is deeper joins the last group
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "a/b/package.json"
          effect: "none"
          surface: "deps"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "x.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "a/package-lock.json"
          effect: "none"
          surface: "deps"
          band: "auto"
          companion: true
          s: 1
          d: 1
          rpn: 1
      commits: 
        - sha: "c1"
          paths: 
            - "a/b/package.json"
        - sha: "c2"
          paths: 
            - "x.ts"
            - "a/package-lock.json"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "a/b/package.json"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "a/package-lock.json"
            - "x.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-prepare"
        - "git cherry-pick c2"
      """

  Scenario: Only companions make no group
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "a.test.ts"
          effect: "none"
          surface: "test"
          band: "auto"
          companion: true
          s: 1
          d: 2
          rpn: 2
      commits: 
        - sha: "c1"
          paths: 
            - "a.test.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: []
      manual: []
      commands: []
      """

  Scenario: A commit that touches no file is not placed
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "b.ts"
          effect: "modify"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
      commits: 
        - sha: "c1"
          paths: 
            - "a.ts"
        - sha: "c2"
          paths: 
            - "b.ts"
        - sha: "c3"
          paths: 
            - "other.txt"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "a.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 27
          band: "review"
          paths: 
            - "b.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-prepare"
        - "git cherry-pick c2"
      """

  Scenario: The risk and band of each group
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 4
          d: 5
          rpn: 20
        - path: "b.ts"
          effect: "modify"
          surface: "code"
          band: "elevated"
          companion: false
          s: 3
          d: 3
          rpn: 45
      commits: 
        - sha: "c1"
          paths: 
            - "a.ts"
        - sha: "c2"
          paths: 
            - "b.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 20
          band: "blocked"
          paths: 
            - "a.ts"
          commits: 
            - "c1"
        - step: "modify"
          effect: "modify"
          risk: 45
          band: "elevated"
          paths: 
            - "b.ts"
          commits: 
            - "c2"
      manual: []
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-modify split/1-prepare"
        - "git cherry-pick c2"
      """

  Scenario: A commit spans groups in the order of its paths
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units: 
        - path: "a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "b.ts"
          effect: "additive"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
        - path: "c.ts"
          effect: "remove"
          surface: "code"
          band: "review"
          companion: false
          s: 3
          d: 3
          rpn: 27
      commits: 
        - sha: "c1"
          paths: 
            - "c.ts"
            - "a.ts"
            - "c.ts"
            - "b.ts"
        - sha: "c2"
          paths: 
            - "b.ts"
      merge-base: "base0"
      head: "head9"
      bands: 
        auto: 
          - 1
          - 12
        review: 
          - 13
          - 40
        elevated: 
          - 41
          - 75
        blocked: 
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "file-level"
      groups: 
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths: 
            - "a.ts"
          commits: 
            - "c1"
        - step: "add-dark"
          effect: "additive"
          risk: 27
          band: "review"
          paths: 
            - "b.ts"
          commits: 
            - "c1"
            - "c2"
        - step: "contract"
          effect: "remove"
          risk: 27
          band: "review"
          paths: 
            - "c.ts"
          commits: 
            - "c1"
      manual: 
        - "c1"
      commands: 
        - "git switch -c split/1-prepare base0"
        - "git checkout head9 -- a.ts"
        - "git commit"
        - "git switch -c split/2-add-dark split/1-prepare"
        - "git checkout head9 -- b.ts"
        - "git commit"
        - "git switch -c split/3-contract split/2-add-dark"
        - "git checkout head9 -- c.ts"
        - "git commit"
      """

  Scenario: A test joins the code it names beside another file of its group
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units:
        - path: "src/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/b.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/z.ts"
          effect: "remove"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/b.test.ts"
          effect: "none"
          surface: "test"
          band: "auto"
          companion: true
          s: 3
          d: 3
          rpn: 8
      commits: []
      merge-base: "base0"
      head: "head9"
      bands:
        auto:
          - 1
          - 12
        review:
          - 13
          - 40
        elevated:
          - 41
          - 75
        blocked:
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups:
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths:
            - "src/a.ts"
            - "src/b.test.ts"
            - "src/b.ts"
          commits: []
        - step: "contract"
          effect: "remove"
          risk: 8
          band: "auto"
          paths:
            - "src/z.ts"
          commits: []
      manual: []
      commands:
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick "
        - "git switch -c split/2-contract split/1-prepare"
        - "git cherry-pick "
      """

  Scenario: A docs file joins the code it names beside another file of its group
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units:
        - path: "src/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/b.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/z.ts"
          effect: "remove"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "docs/b.md"
          effect: "none"
          surface: "docs"
          band: "auto"
          companion: true
          s: 3
          d: 3
          rpn: 8
          text: "Use b first."
      commits: []
      merge-base: "base0"
      head: "head9"
      bands:
        auto:
          - 1
          - 12
        review:
          - 13
          - 40
        elevated:
          - 41
          - 75
        blocked:
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups:
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths:
            - "docs/b.md"
            - "src/a.ts"
            - "src/b.ts"
          commits: []
        - step: "contract"
          effect: "remove"
          risk: 8
          band: "auto"
          paths:
            - "src/z.ts"
          commits: []
      manual: []
      commands:
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick "
        - "git switch -c split/2-contract split/1-prepare"
        - "git cherry-pick "
      """

  Scenario: A lockfile joins its manifest and not the code beside it
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units:
        - path: "app/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "app/package.json"
          effect: "additive"
          surface: "deps"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "app/z.ts"
          effect: "remove"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "app/package-lock.json"
          effect: "none"
          surface: "deps"
          band: "auto"
          companion: true
          s: 3
          d: 3
          rpn: 8
      commits: []
      merge-base: "base0"
      head: "head9"
      bands:
        auto:
          - 1
          - 12
        review:
          - 13
          - 40
        elevated:
          - 41
          - 75
        blocked:
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups:
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths:
            - "app/a.ts"
          commits: []
        - step: "add-dark"
          effect: "additive"
          risk: 8
          band: "auto"
          paths:
            - "app/package-lock.json"
            - "app/package.json"
          commits: []
        - step: "contract"
          effect: "remove"
          risk: 8
          band: "auto"
          paths:
            - "app/z.ts"
          commits: []
      manual: []
      commands:
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick "
        - "git switch -c split/2-add-dark split/1-prepare"
        - "git cherry-pick "
        - "git switch -c split/3-contract split/2-add-dark"
        - "git cherry-pick "
      """

  Scenario: A lockfile joins its manifest beside another file of its group
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units:
        - path: "app/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "app/package.json"
          effect: "none"
          surface: "deps"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/z.ts"
          effect: "remove"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "app/package-lock.json"
          effect: "none"
          surface: "deps"
          band: "auto"
          companion: true
          s: 3
          d: 3
          rpn: 8
      commits: []
      merge-base: "base0"
      head: "head9"
      bands:
        auto:
          - 1
          - 12
        review:
          - 13
          - 40
        elevated:
          - 41
          - 75
        blocked:
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups:
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths:
            - "app/a.ts"
            - "app/package-lock.json"
            - "app/package.json"
          commits: []
        - step: "contract"
          effect: "remove"
          risk: 8
          band: "auto"
          paths:
            - "src/z.ts"
          commits: []
      manual: []
      commands:
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick "
        - "git switch -c split/2-contract split/1-prepare"
        - "git cherry-pick "
      """

  Scenario: A commit that also touches a file that is no longer changed is not split
    When I run "urn:urn-smith-tools:risk-scan:operation:split-plan" with:
      """
      units:
        - path: "src/a.ts"
          effect: "none"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
        - path: "src/z.ts"
          effect: "remove"
          surface: "code"
          band: "auto"
          companion: false
          s: 3
          d: 3
          rpn: 8
      commits:
        - sha: "c1"
          paths:
            - "src/a.ts"
            - "src/gone.ts"
        - sha: "c2"
          paths:
            - "src/z.ts"
      merge-base: "base0"
      head: "head9"
      bands:
        auto:
          - 1
          - 12
        review:
          - 13
          - 40
        elevated:
          - 41
          - 75
        blocked:
          - 76
          - 125
      """
    Then the output is "result":
      """
      strategy: "cherry-pick"
      groups:
        - step: "prepare"
          effect: "none"
          risk: 8
          band: "auto"
          paths:
            - "src/a.ts"
          commits:
            - "c1"
        - step: "contract"
          effect: "remove"
          risk: 8
          band: "auto"
          paths:
            - "src/z.ts"
          commits:
            - "c2"
      manual: []
      commands:
        - "git switch -c split/1-prepare base0"
        - "git cherry-pick c1"
        - "git switch -c split/2-contract split/1-prepare"
        - "git cherry-pick c2"
      """
