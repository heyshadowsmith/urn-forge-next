Feature: unit-score
  The Severity from the Surface, tier and reversibility, the highest Occurrence signal, and the Detection from the strongest check of a file
  Scores one changed file by the FMEA method of the risk map

  Scenario: A code change at the default tier with high coverage
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: A lockfile scores with its manifest
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "deps"
      tier: 3
      lockfile: true
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 1
      o: 1
      d: 1
      rpn: 1
      rollout: false
      bug:
        name: "with-manifest"
      miss:
        name: "with-manifest"
      reasons: 
        - "S, O, D: lockfile scored with its manifest"
      """

  Scenario: A docs file
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "docs"
      tier: 3
      lockfile: false
      companion: true
      reversible: true
      effect: "none"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: false
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 1
      o: 1
      d: 1
      rpn: 1
      rollout: false
      bug:
        name: "companion-file"
        surface: "docs"
      miss:
        name: "docs-only"
      reasons: 
        - "S: docs"
        - "O: docs"
        - "D: docs"
      """

  Scenario: A test file
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "test"
      tier: 3
      lockfile: false
      companion: true
      reversible: true
      effect: "none"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 1
      o: 1
      d: 2
      rpn: 2
      rollout: false
      bug:
        name: "companion-file"
        surface: "test"
      miss:
        name: "run-by-ci"
        surface: "test"
      reasons: 
        - "S: test"
        - "O: test"
        - "D: test, run by CI"
      """

  Scenario: A build file at tier 3 is capped at 2
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "build"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 2
      o: 3
      d: 2
      rpn: 12
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "run-by-ci"
        surface: "build"
      reasons: 
        - "S: build, tier 3 capped at 2"
        - "O: modify, 10 logic lines"
        - "D: build, run by CI"
      """

  Scenario: A build file at tier 1 keeps tier 1
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "build"
      tier: 1
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 1
      o: 3
      d: 2
      rpn: 6
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "run-by-ci"
        surface: "build"
      reasons: 
        - "S: build, tier 1 capped at 2"
        - "O: modify, 10 logic lines"
        - "D: build, run by CI"
      """

  Scenario: A deps file at tier 2 is raised to 3
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "deps"
      tier: 2
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      dependency-occurrence: 3
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "dependency-changes"
      miss:
        name: "deps-passing"
      reasons: 
        - "S: deps, tier 2 raised to at least 3"
        - "O: dependency changes"
        - "D: deps, suite passes"
      """

  Scenario: A deps file at tier 5 keeps tier 5
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "deps"
      tier: 5
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      dependency-occurrence: 3
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 5
      o: 3
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "dependency-changes"
      miss:
        name: "deps-passing"
      reasons: 
        - "S: deps, tier 5 raised to at least 3"
        - "O: dependency changes"
        - "D: deps, suite passes"
      """

  Scenario: A contract at tier 2 is raised to 4
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "contract"
      tier: 2
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 4
      o: 3
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: contract, tier 2 raised to at least 4"
        - "O: modify, 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: A schema at tier 5 keeps tier 5
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "schema"
      tier: 5
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 5
      o: 3
      d: 4
      rpn: 60
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "schema-unchecked"
      reasons: 
        - "S: schema, tier 5 raised to at least 4"
        - "O: modify, 10 logic lines"
        - "D: schema, no migration checker configured"
      """

  Scenario: An instruction at tier 1 is raised to 4
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "instruction"
      tier: 1
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 4
      o: 3
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "instruction"
      reasons: 
        - "S: instruction, tier 1 raised to at least 4"
        - "O: modify, 10 logic lines"
        - "D: instruction, read by agents with no test signal"
      """

  Scenario: An instruction at tier 5 keeps tier 5
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "instruction"
      tier: 5
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 5
      o: 3
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "instruction"
      reasons: 
        - "S: instruction, tier 5 raised to at least 4"
        - "O: modify, 10 logic lines"
        - "D: instruction, read by agents with no test signal"
      """

  Scenario: A config file at tier 5
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "config"
      tier: 5
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 5
      o: 3
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 5"
        - "O: modify, 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: A change that is not reversible adds one
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: false
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 4
      o: 3
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "S: +1, not reversible"
        - "O: modify, 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: A change that is not reversible stays at 5
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 5
      lockfile: false
      companion: false
      reversible: false
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 5
      o: 3
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 5"
        - "S: +1, not reversible"
        - "O: modify, 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: A mechanical change of Effect none
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "none"
      verification: "mechanical"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 1
      d: 1
      rpn: 3
      rollout: false
      bug:
        name: "none-mechanical"
      miss:
        name: "mechanical-check"
      reasons: 
        - "S: tier 3"
        - "O: none, mechanical"
        - "D: none, mechanical check"
      """

  Scenario: A test-backed change of Effect none
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "none"
      verification: "test-backed"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 1
      d: 3
      rpn: 9
      rollout: false
      bug:
        name: "none-test-backed"
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: none, test-backed"
        - "D: coverage 85%"
      """

  Scenario: An Effect none that no check proved
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "config"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "none"
      verification: "unverified"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "logic-lines-unproven"
        effect: "none"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: none (unverified), 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: A verified additive change
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "additive"
      verification: "verified"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 2
      d: 3
      rpn: 18
      rollout: false
      bug:
        name: "additive-verified"
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: additive, verified unreachable"
        - "D: coverage 85%"
      """

  Scenario: An additive change that is not verified
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "additive"
      verification: "unverified"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "logic-lines-unproven"
        effect: "additive"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: additive (unverified), 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: A modify with no verification and 50 logic lines
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 50
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 50
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 50 logic lines"
        - "D: coverage 85%"
      """

  Scenario: 51 logic lines
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 51
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 4
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 51
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 51 logic lines"
        - "D: coverage 85%"
      """

  Scenario: 400 logic lines
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 400
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 4
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 400
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 400 logic lines"
        - "D: coverage 85%"
      """

  Scenario: 401 logic lines
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 401
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 5
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 401
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 401 logic lines"
        - "D: coverage 85%"
      """

  Scenario: Complexity at the O3 limit
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 2
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: Complexity just past the O3 limit
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 3
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 4
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "complexity"
        count: 3
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: complexity +3"
        - "D: coverage 85%"
      """

  Scenario: Complexity at the O4 limit
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 10
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 4
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "complexity"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: complexity +10"
        - "D: coverage 85%"
      """

  Scenario: Complexity just past the O4 limit
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 11
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 5
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "complexity"
        count: 11
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: complexity +11"
        - "D: coverage 85%"
      """

  Scenario: Complexity that ties the logic size keeps the logic reason
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 60
      complexity: 3
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 4
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 60
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 60 logic lines"
        - "D: coverage 85%"
      """

  Scenario: A dependency change sets the Occurrence
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "deps"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      dependency-occurrence: 5
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 5
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "dependency-changes"
      miss:
        name: "deps-passing"
      reasons: 
        - "S: deps, tier 3 raised to at least 3"
        - "O: dependency changes"
        - "D: deps, suite passes"
      """

  Scenario: A lockfile without its manifest
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "deps"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: true
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "lockfile-alone"
      miss:
        name: "deps-passing"
      reasons: 
        - "S: deps, tier 3 raised to at least 3"
        - "O: lockfile without its manifest"
        - "D: deps, suite passes"
      """

  Scenario: One hotspot incident
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 1
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 4
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "hotspot"
        count: 1
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: hotspot, 1 incident"
        - "D: coverage 85%"
      """

  Scenario: Two hotspot incidents
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 2
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 5
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "hotspot"
        count: 2
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: hotspot, 2 incidents"
        - "D: coverage 85%"
      """

  Scenario: No hotspot below the limit
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 2
        hotspot-o5: 3
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: Two incidents under the O5 limit
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 2
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 3
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 4
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "hotspot"
        count: 2
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: hotspot, 2 incidents"
        - "D: coverage 85%"
      """

  Scenario: A hotspot ties the logic size, and the first reason stays
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 60
      complexity: 0
      hotspots: 1
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 4
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 60
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 60 logic lines"
        - "D: coverage 85%"
      """

  Scenario: A concurrency pattern in an added line
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: 
        - "\\bMutex\\b"
        - "lock\\("
      added-texts: 
        - "const x = 1;"
        - "await lock(a);"
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 5
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "concurrency-pattern"
        pattern: "lock\\("
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: concurrency pattern lock\\("
        - "D: coverage 85%"
      """

  Scenario: A concurrency pattern that no added line has
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: 
        - "\\bMutex\\b"
      added-texts: 
        - "const x = 1;"
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: A pattern that is not a regular expression matches nothing
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: 
        - "("
        - "lock"
      added-texts: 
        - "(lock)"
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 5
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "concurrency-pattern"
        pattern: "lock"
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: concurrency pattern lock"
        - "D: coverage 85%"
      """

  Scenario: The first matching pattern names the reason
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: 
        - "a"
        - "b"
      added-texts: 
        - "ab"
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 5
      d: 3
      rpn: 45
      rollout: false
      bug:
        name: "concurrency-pattern"
        pattern: "a"
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: concurrency pattern a"
        - "D: coverage 85%"
      """

  Scenario: Full coverage behind a default-off flag
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 100
      flag-gated: true
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 1
      rpn: 9
      rollout: true
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "full-coverage-behind-flag"
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: full coverage behind a default-off flag"
      """

  Scenario: Full coverage behind a canary is not a flag
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 100
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: true
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 2
      rpn: 18
      rollout: true
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage-with-control"
        count: 100
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 100% with rollout control"
      """

  Scenario: An instruction
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "instruction"
      tier: 4
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 4
      o: 3
      d: 3
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "instruction"
      reasons: 
        - "S: instruction, tier 4 raised to at least 4"
        - "O: modify, 10 logic lines"
        - "D: instruction, read by agents with no test signal"
      """

  Scenario: The risk map that validates with a passing suite
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "config"
      tier: 5
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: true
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 5
      o: 3
      d: 2
      rpn: 30
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "risk-map-valid"
      reasons: 
        - "S: tier 5"
        - "O: modify, 10 logic lines"
        - "D: risk map validates and the suite passes"
      """

  Scenario: The risk map that fails validation
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "config"
      tier: 5
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: true
      map-valid: false
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 5
      o: 3
      d: 5
      rpn: 75
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "risk-map-invalid"
      reasons: 
        - "S: tier 5"
        - "O: modify, 10 logic lines"
        - "D: risk map fails validation or the suite"
      """

  Scenario: The risk map with a failing suite
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "config"
      tier: 5
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: true
      map-valid: true
      suite: "failed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 5
      o: 3
      d: 5
      rpn: 75
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "risk-map-invalid"
      reasons: 
        - "S: tier 5"
        - "O: modify, 10 logic lines"
        - "D: risk map fails validation or the suite"
      """

  Scenario: Flag registry values only
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "config"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: true
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 2
      rpn: 18
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "registry-values"
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: flag registry values only"
      """

  Scenario: Flag registry values only in a file that is not config
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: true
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 85
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 85%"
      """

  Scenario: Deps with a failing suite
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "deps"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      dependency-occurrence: 3
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "failed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 5
      rpn: 45
      rollout: false
      bug:
        name: "dependency-changes"
      miss:
        name: "deps-failing"
      reasons: 
        - "S: deps, tier 3 raised to at least 3"
        - "O: dependency changes"
        - "D: deps, suite not passing"
      """

  Scenario: Deps behind a canary
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "deps"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      dependency-occurrence: 3
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: true
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 2
      rpn: 18
      rollout: true
      bug:
        name: "dependency-changes"
      miss:
        name: "deps-canary"
      reasons: 
        - "S: deps, tier 3 raised to at least 3"
        - "O: dependency changes"
        - "D: deps, canary"
      """

  Scenario: Schema with passing migration checks
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "schema"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "pass"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 4
      o: 3
      d: 2
      rpn: 24
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "schema-pass"
      reasons: 
        - "S: schema, tier 3 raised to at least 4"
        - "O: modify, 10 logic lines"
        - "D: schema, migration checks pass"
      """

  Scenario: Schema with failing migration checks
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "schema"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "fail"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 4
      o: 3
      d: 4
      rpn: 48
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "schema-fail"
      reasons: 
        - "S: schema, tier 3 raised to at least 4"
        - "O: modify, 10 logic lines"
        - "D: schema, migration checks fail"
      """

  Scenario: Schema with no migration checker
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "schema"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 85
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 4
      o: 3
      d: 4
      rpn: 48
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "schema-unchecked"
      reasons: 
        - "S: schema, tier 3 raised to at least 4"
        - "O: modify, 10 logic lines"
        - "D: schema, no migration checker configured"
      """

  Scenario: A workflow that runs on the pull request
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "build"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: true
      loaded-by-tested-code: false
      script: false
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 2
      o: 3
      d: 2
      rpn: 12
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "run-by-ci"
        surface: "build"
      reasons: 
        - "S: build, tier 3 capped at 2"
        - "O: modify, 10 logic lines"
        - "D: build, run by CI"
      """

  Scenario: A workflow that runs on the pull request in config
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "config"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: true
      loaded-by-tested-code: false
      script: false
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 2
      rpn: 18
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "workflow-on-pull-request"
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: workflow, runs on this pull request"
      """

  Scenario: A data file that tested code loads
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "config"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: true
      script: false
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "loaded-passing"
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: loaded by tested code, suite passes"
      """

  Scenario: A data file that tested code loads, with a failing suite
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "config"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "unknown"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: true
      script: false
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 5
      rpn: 45
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "loaded-failing"
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: loaded by tested code, suite not passing"
      """

  Scenario: A script that tested code loads still needs coverage
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: true
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 5
      rpn: 45
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "no-coverage-data"
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: no coverage data"
      """

  Scenario: Code with no coverage data
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 5
      rpn: 45
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "no-coverage-data"
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: no coverage data"
      """

  Scenario: Config with no coverage data
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "config"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 4
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "not-executable"
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: not executable, no test signal"
      """

  Scenario: Coverage at the D2 minimum with rollout control
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 80
      flag-gated: true
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 2
      rpn: 18
      rollout: true
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage-with-control"
        count: 80
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 80% with rollout control"
      """

  Scenario: Coverage at the D2 minimum with a canary
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 80
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: true
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 2
      rpn: 18
      rollout: true
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage-with-control"
        count: 80
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 80% with rollout control"
      """

  Scenario: Coverage just under the D2 minimum with rollout control
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 79
      flag-gated: true
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: true
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage-with-control"
        count: 79
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 79% with rollout control"
      """

  Scenario: Coverage at the D2 minimum with no rollout control
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 80
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 80
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 80%"
      """

  Scenario: Coverage at the D3 minimum with rollout control
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 50
      flag-gated: true
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 3
      rpn: 27
      rollout: true
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage-with-control"
        count: 50
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 50% with rollout control"
      """

  Scenario: Coverage just under the D3 minimum with rollout control
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 49
      flag-gated: true
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 4
      rpn: 36
      rollout: true
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 49
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 49%"
      """

  Scenario: Coverage under the D2 minimum with no rollout control
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 79
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 4
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 79
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 79%"
      """

  Scenario: Coverage of 1
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 1
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 4
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "coverage"
        count: 1
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 1%"
      """

  Scenario: Coverage of 0 with logic
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 0
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 5
      rpn: 45
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "no-coverage"
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: coverage 0%"
      """

  Scenario: Coverage of 0 with no logic
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 0
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 0
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 4
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 0
      miss:
        name: "no-coverage-no-logic"
      reasons: 
        - "S: tier 3"
        - "O: modify, 0 logic lines"
        - "D: coverage 0%, no logic lines"
      """

  Scenario: Coverage of 0 with one logic line
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.ts"
      surface: "code"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 1
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      coverage: 0
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: true
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 5
      rpn: 45
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 1
      miss:
        name: "no-coverage"
      reasons: 
        - "S: tier 3"
        - "O: modify, 1 logic lines"
        - "D: coverage 0%"
      """

  Scenario: A data file that no tested code loads
    When I run "urn:urn-smith-tools:risk-scan:operation:unit-score" with:
      """
      path: "src/a.json"
      surface: "config"
      tier: 3
      lockfile: false
      companion: false
      reversible: true
      effect: "modify"
      lockfile-alone: false
      logic: 10
      complexity: 0
      hotspots: 0
      concurrency-patterns: []
      added-texts: []
      flag-gated: false
      risk-map: false
      map-valid: true
      suite: "passed"
      registry-values-only: false
      canary: false
      schema-check: "none"
      runs-on-pull-request: false
      loaded-by-tested-code: false
      script: false
      thresholds: 
        logic-o3-max: 50
        logic-o4-max: 400
        complexity-o3-max: 2
        complexity-o4-max: 10
        hotspot-o4: 1
        hotspot-o5: 2
        d2-min-coverage: 80
        d3-min-coverage: 50
      """
    Then the output is "result":
      """
      s: 3
      o: 3
      d: 4
      rpn: 36
      rollout: false
      bug:
        name: "logic-lines"
        effect: "modify"
        count: 10
      miss:
        name: "not-executable"
      reasons: 
        - "S: tier 3"
        - "O: modify, 10 logic lines"
        - "D: not executable, no test signal"
      """
