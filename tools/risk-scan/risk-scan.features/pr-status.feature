Feature: pr-status
  The label, commit status, approvals and automatic merge that a scan sets on its pull request, by its rollout
  Applies the verdict to the pull request

  Scenario: Shadow mode never fails
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "blocked"
      risk: 100
      rollout: "shadow"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:blocked"
      stale: []
      state: "success"
      description: "shadow: blocked, risk 100"
      dismiss: false
      automerge: false
      """

  Scenario: Shadow mode marks an elevated verdict with no Rollback
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "elevated"
      risk: 40
      rollout: "shadow"
      rollback-missing: true
      labels: 
        - "bug"
      """
    Then the output is "result":
      """
      label: "risk:elevated"
      stale: []
      state: "success"
      description: "shadow: elevated, risk 40, needs ## Rollback"
      dismiss: false
      automerge: false
      """

  Scenario: An enforced elevated verdict with no Rollback fails
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "elevated"
      risk: 40
      rollout: "bands"
      rollback-missing: true
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:elevated"
      stale: []
      state: "failure"
      description: "elevated, risk 40, needs ## Rollback"
      dismiss: false
      automerge: false
      """

  Scenario: An enforced elevated verdict with a Rollback passes
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "elevated"
      risk: 40
      rollout: "bands"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:elevated"
      stale: []
      state: "success"
      description: "elevated, risk 40"
      dismiss: false
      automerge: false
      """

  Scenario: Hygiene fails an invalid verdict
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "invalid"
      risk: 0
      rollout: "hygiene"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:invalid"
      stale: []
      state: "failure"
      description: "invalid, risk 0"
      dismiss: false
      automerge: false
      """

  Scenario: Hygiene fails a split
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "split"
      risk: 30
      rollout: "hygiene"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:split"
      stale: []
      state: "failure"
      description: "split, risk 30"
      dismiss: false
      automerge: false
      """

  Scenario: Hygiene lets a blocked verdict pass
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "blocked"
      risk: 100
      rollout: "hygiene"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:blocked"
      stale: []
      state: "success"
      description: "blocked, risk 100"
      dismiss: false
      automerge: false
      """

  Scenario: Hygiene lets an elevated verdict with no Rollback pass
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "elevated"
      risk: 40
      rollout: "hygiene"
      rollback-missing: true
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:elevated"
      stale: []
      state: "success"
      description: "elevated, risk 40, needs ## Rollback"
      dismiss: false
      automerge: false
      """

  Scenario: Bands fail a blocked verdict
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "blocked"
      risk: 100
      rollout: "bands"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:blocked"
      stale: []
      state: "failure"
      description: "blocked, risk 100"
      dismiss: false
      automerge: false
      """

  Scenario: Bands let a review verdict pass
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "review"
      risk: 18
      rollout: "bands"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:review"
      stale: []
      state: "success"
      description: "review, risk 18"
      dismiss: false
      automerge: false
      """

  Scenario: A label that is already there is not stale
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "review"
      risk: 18
      rollout: "bands"
      rollback-missing: false
      labels: 
        - "risk:review"
        - "bug"
      """
    Then the output is "result":
      """
      label: "risk:review"
      stale: []
      state: "success"
      description: "review, risk 18"
      dismiss: false
      automerge: false
      """

  Scenario: Stale labels and the verdict before
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "review"
      risk: 18
      rollout: "bands"
      rollback-missing: false
      labels: 
        - "risk:auto"
        - "risk:old"
        - "risk:split"
        - "riskier"
      """
    Then the output is "result":
      """
      label: "risk:review"
      stale: 
        - "risk:auto"
        - "risk:old"
        - "risk:split"
      state: "success"
      description: "review, risk 18"
      previous: "auto"
      dismiss: true
      automerge: false
      """

  Scenario: A verdict that rises clears approvals
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "blocked"
      risk: 100
      rollout: "bands"
      rollback-missing: false
      labels: 
        - "risk:review"
      """
    Then the output is "result":
      """
      label: "risk:blocked"
      stale: 
        - "risk:review"
      state: "failure"
      description: "blocked, risk 100"
      previous: "review"
      dismiss: true
      automerge: false
      """

  Scenario: A verdict that falls keeps approvals
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "review"
      risk: 18
      rollout: "auto"
      rollback-missing: false
      labels: 
        - "risk:blocked"
      """
    Then the output is "result":
      """
      label: "risk:review"
      stale: 
        - "risk:blocked"
      state: "success"
      description: "review, risk 18"
      previous: "blocked"
      dismiss: false
      automerge: false
      """

  Scenario: A verdict that rises keeps approvals under hygiene
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "blocked"
      risk: 100
      rollout: "hygiene"
      rollback-missing: false
      labels: 
        - "risk:review"
      """
    Then the output is "result":
      """
      label: "risk:blocked"
      stale: 
        - "risk:review"
      state: "success"
      description: "blocked, risk 100"
      previous: "review"
      dismiss: false
      automerge: false
      """

  Scenario: A verdict that rises keeps approvals in shadow mode
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "blocked"
      risk: 100
      rollout: "shadow"
      rollback-missing: false
      labels: 
        - "risk:review"
      """
    Then the output is "result":
      """
      label: "risk:blocked"
      stale: 
        - "risk:review"
      state: "success"
      description: "shadow: blocked, risk 100"
      previous: "review"
      dismiss: false
      automerge: false
      """

  Scenario: Only the first stale verdict counts as the verdict before
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "review"
      risk: 18
      rollout: "bands"
      rollback-missing: false
      labels: 
        - "risk:blocked"
        - "risk:auto"
      """
    Then the output is "result":
      """
      label: "risk:review"
      stale: 
        - "risk:blocked"
        - "risk:auto"
      state: "success"
      description: "review, risk 18"
      previous: "blocked"
      dismiss: false
      automerge: false
      """

  Scenario: A stale label that names no verdict clears nothing
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "blocked"
      risk: 100
      rollout: "bands"
      rollback-missing: false
      labels: 
        - "risk:unknown"
      """
    Then the output is "result":
      """
      label: "risk:blocked"
      stale: 
        - "risk:unknown"
      state: "failure"
      description: "blocked, risk 100"
      dismiss: false
      automerge: false
      """

  Scenario: An auto verdict merges on its own in auto rollout
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "auto"
      risk: 2
      rollout: "auto"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:auto"
      stale: []
      state: "success"
      description: "auto, risk 2"
      dismiss: false
      automerge: true
      """

  Scenario: An auto verdict waits under bands
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "auto"
      risk: 2
      rollout: "bands"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:auto"
      stale: []
      state: "success"
      description: "auto, risk 2"
      dismiss: false
      automerge: false
      """

  Scenario: A review verdict waits in auto rollout
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "review"
      risk: 18
      rollout: "auto"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:review"
      stale: []
      state: "success"
      description: "review, risk 18"
      dismiss: false
      automerge: false
      """

  Scenario: A long description stops at 140 characters
    When I run "urn:urn-smith-tools:risk-scan:operation:pr-status" with:
      """
      verdict: "review"
      risk: 99999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999
      rollout: "bands"
      rollback-missing: false
      labels: []
      """
    Then the output is "result":
      """
      label: "risk:review"
      stale: []
      state: "success"
      description: "review, risk 9999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999"
      dismiss: false
      automerge: false
      """
