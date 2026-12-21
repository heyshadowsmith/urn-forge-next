Feature: hotspot-count
  The number of commits in the window that fix, revert or carry an Incident trailer
  Finds how often a file broke before

  Scenario: No commit counts nothing
    When I run "urn:urn-smith-tools:risk-scan:operation:hotspot-count" with:
      """
      log: ""
      until: 1000000
      lookback-days: 1
      """
    Then the output is "result":
      """
      0
      """

  Scenario: A fix, a scoped fix, a breaking fix and a revert count
    When I run "urn:urn-smith-tools:risk-scan:operation:hotspot-count" with:
      """
      log: "abc\u001f1000000\u001ffix: a\u001e\nabc\u001f999990\u001ffix(x): b\u001e\nabc\u001f999980\u001ffix!: c\u001e\nabc\u001f999970\u001fRevert \"feat: d\"\u001e\nabc\u001f999960\u001ffix(y)!: e\u001e\n"
      until: 1000000
      lookback-days: 1
      """
    Then the output is "result":
      """
      5
      """

  Scenario: A feature, a fix in the middle of a subject and a lowercase revert do not count
    When I run "urn:urn-smith-tools:risk-scan:operation:hotspot-count" with:
      """
      log: "abc\u001f1000000\u001ffeat: a\u001e\nabc\u001f1000000\u001fchore: fix: b\u001e\nabc\u001f1000000\u001frevert c\u001e\nabc\u001f1000000\u001ffixes: d\u001e\nabc\u001f1000000\u001fReverted e\u001e\n"
      until: 1000000
      lookback-days: 1
      """
    Then the output is "result":
      """
      0
      """

  Scenario: An Incident trailer counts on any commit
    When I run "urn:urn-smith-tools:risk-scan:operation:hotspot-count" with:
      """
      log: "abc\u001f1000000\u001ffeat: a\u001fINC-1\u001e\nabc\u001f1000000\u001fdocs: b\u001f  \u001e\nabc\u001f1000000\u001fdocs: c\u001f\u001e\n"
      until: 1000000
      lookback-days: 1
      """
    Then the output is "result":
      """
      1
      """

  Scenario: Only commits inside the window count
    When I run "urn:urn-smith-tools:risk-scan:operation:hotspot-count" with:
      """
      log: "abc\u001f1000000\u001ffix: at the end\u001e\nabc\u001f1000001\u001ffix: after\u001e\nabc\u001f913600\u001ffix: at the start\u001e\nabc\u001f913599\u001ffix: before\u001e\n"
      until: 1000000
      lookback-days: 1
      """
    Then the output is "result":
      """
      2
      """

  Scenario: A record with no time does not count
    When I run "urn:urn-smith-tools:risk-scan:operation:hotspot-count" with:
      """
      log: "abc\u001fx\u001ffix: a\u001e\nabc\u001e\nabc\u001f\u001ffix: b\u001e\n"
      until: 1000000
      lookback-days: 1
      """
    Then the output is "result":
      """
      0
      """

  Scenario: Blank records between commits count nothing
    When I run "urn:urn-smith-tools:risk-scan:operation:hotspot-count" with:
      """
      log: "\u001e\nabc\u001f1000000\u001ffix: a\u001e\n  \u001e"
      until: 1000000
      lookback-days: 1
      """
    Then the output is "result":
      """
      1
      """

  Scenario: An empty time is the first second
    When I run "urn:urn-smith-tools:risk-scan:operation:hotspot-count" with:
      """
      log: "abc\u001f\u001ffix: a\u001e\nabc\u001f \u001ffix: b\u001e\nabc\u001f\u001e\nabc\u001e\n"
      until: 86400
      lookback-days: 1
      """
    Then the output is "result":
      """
      2
      """
