Feature: parse-hunks
  The added and deleted lines of a patch, numbered from the start of each hunk
  Reads which lines of a file a change touches

  Scenario: One hunk that changes a line
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-hunks" with:
      """
      patch: "diff --git a/x b/x\n--- a/x\n+++ b/x\n@@ -2 +2 @@\n-old\n+new\n"
      """
    Then the output is "result":
      """
      added:
        - number: 2
          text: "new"
      deleted:
        - number: 2
          text: "old"
      """

  Scenario: Hunks with counts, and lines that follow
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-hunks" with:
      """
      patch: "@@ -3,2 +3,3 @@\n-a\n-b\n+c\n+d\n+e\n@@ -10,0 +12,1 @@\n+f\n"
      """
    Then the output is "result":
      """
      added:
        - number: 3
          text: "c"
        - number: 4
          text: "d"
        - number: 5
          text: "e"
        - number: 12
          text: "f"
      deleted:
        - number: 3
          text: "a"
        - number: 4
          text: "b"
      """

  Scenario: Context lines move both counts
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-hunks" with:
      """
      patch: "@@ -1,3 +1,3 @@\n same\n-old\n+new\n same\n"
      """
    Then the output is "result":
      """
      added:
        - number: 2
          text: "new"
      deleted:
        - number: 2
          text: "old"
      """

  Scenario: Lines before the first hunk are no change
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-hunks" with:
      """
      patch: "+++ b/x\n--- a/x\n+not yet\n@@ -1 +1 @@\n+yes\n"
      """
    Then the output is "result":
      """
      added:
        - number: 1
          text: "yes"
      deleted: []
      """

  Scenario: A line that is not a change, a context or a hunk
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-hunks" with:
      """
      patch: "@@ -1 +1 @@\n\\ No newline at end of file\n+a\n"
      """
    Then the output is "result":
      """
      added:
        - number: 1
          text: "a"
      deleted: []
      """

  Scenario: An empty patch
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-hunks" with:
      """
      patch: ""
      """
    Then the output is "result":
      """
      added: []
      deleted: []
      """

  Scenario: A plus sign alone is an empty added line
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-hunks" with:
      """
      patch: "@@ -0,0 +7 @@\n+\n"
      """
    Then the output is "result":
      """
      added:
        - number: 7
          text: ""
      deleted: []
      """

  Scenario: A context line before the first hunk is no change
    When I run "urn:urn-smith-tools:risk-scan:operation:parse-hunks" with:
      """
      patch: " text\n@@ -2 +2 @@\n-old\n+new\n"
      """
    Then the output is "result":
      """
      added:
        - number: 2
          text: "new"
      deleted:
        - number: 2
          text: "old"
      """
