Feature: rename-conflicts
  Each old name that got another new name than before, or whose new name was already the new name of another
  Finds a rename that is not the same in every file

  Scenario: No rename
    When I run "urn:urn-smith-tools:risk-scan:operation:rename-conflicts" with:
      """
      renames: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: The same rename in two files
    When I run "urn:urn-smith-tools:risk-scan:operation:rename-conflicts" with:
      """
      renames:
        - from: "a"
          to: "b"
        - from: "a"
          to: "b"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: Two renames of two names
    When I run "urn:urn-smith-tools:risk-scan:operation:rename-conflicts" with:
      """
      renames:
        - from: "a"
          to: "b"
        - from: "c"
          to: "d"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: One name with two new names
    When I run "urn:urn-smith-tools:risk-scan:operation:rename-conflicts" with:
      """
      renames:
        - from: "a"
          to: "b"
        - from: "a"
          to: "c"
      """
    Then the output is "result":
      """
      - "a"
      """

  Scenario: Two names with one new name
    When I run "urn:urn-smith-tools:risk-scan:operation:rename-conflicts" with:
      """
      renames:
        - from: "a"
          to: "b"
        - from: "c"
          to: "b"
      """
    Then the output is "result":
      """
      - "c"
      """

  Scenario: A name that conflicts two times is listed once
    When I run "urn:urn-smith-tools:risk-scan:operation:rename-conflicts" with:
      """
      renames:
        - from: "a"
          to: "b"
        - from: "a"
          to: "c"
        - from: "a"
          to: "b"
      """
    Then the output is "result":
      """
      - "a"
      """
