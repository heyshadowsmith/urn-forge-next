Feature: can-use-standing-reason
  True when no commit follows the standing reason, or when the verdict of the risk scan is auto
  Stops a branch that skips the question to the human but does not score auto

  Scenario: A branch that does not follow the standing reason needs no score
    When I run "urn:urn-smith-tools:pr-prep:operation:can-use-standing-reason" with:
      """
      follows-standing-reason: false
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A branch that does not follow the standing reason can score review
    When I run "urn:urn-smith-tools:pr-prep:operation:can-use-standing-reason" with:
      """
      follows-standing-reason: false
      verdict: "review"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A branch that follows the standing reason and scores auto can use it
    When I run "urn:urn-smith-tools:pr-prep:operation:can-use-standing-reason" with:
      """
      follows-standing-reason: true
      verdict: "auto"
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A branch that follows the standing reason and scores review cannot use it
    When I run "urn:urn-smith-tools:pr-prep:operation:can-use-standing-reason" with:
      """
      follows-standing-reason: true
      verdict: "review"
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A branch that follows the standing reason with no risk report cannot use it
    When I run "urn:urn-smith-tools:pr-prep:operation:can-use-standing-reason" with:
      """
      follows-standing-reason: true
      """
    Then the output is "result":
      """
      false
      """
