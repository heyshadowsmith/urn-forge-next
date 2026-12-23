Feature: fails
  True when a required check did not pass
  Lets a warning through, and stops on a missing tool or setting

  Scenario: A required check that did not pass fails the doctor
    When I run "urn:urn-smith-tools:doctor:operation:fails" with:
      """
      results:
        - name: "x"
          ok: true
          required: true
          detail: "d"
        - name: "x"
          ok: false
          required: true
          detail: "d"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A check that is not required only warns
    When I run "urn:urn-smith-tools:doctor:operation:fails" with:
      """
      results:
        - name: "x"
          ok: true
          required: true
          detail: "d"
        - name: "x"
          ok: false
          required: false
          detail: "d"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: No results do not fail
    When I run "urn:urn-smith-tools:doctor:operation:fails" with:
      """
      results: []
      """
    Then the output is "result":
      """
      false
      """
