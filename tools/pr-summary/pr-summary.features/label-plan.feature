Feature: label-plan
  The managed labels to take off a pull request and the labels to put on it
  Changes only the labels that the summary owns

  Scenario: New labels are added
    When I run "urn:urn-smith-tools:pr-summary:operation:label-plan" with:
      """
      current: []
      wanted: 
        - "type: feat"
      """
    Then the output is "result":
      """
      remove: []
      add: 
        - "type: feat"
      """

  Scenario: Labels that stay are left alone
    When I run "urn:urn-smith-tools:pr-summary:operation:label-plan" with:
      """
      current: 
        - "type: feat"
        - "bug"
      wanted: 
        - "type: feat"
      """
    Then the output is "result":
      """
      remove: []
      add: []
      """

  Scenario: Stale managed labels go and other labels stay
    When I run "urn:urn-smith-tools:pr-summary:operation:label-plan" with:
      """
      current: 
        - "type: fix"
        - "needs: commit reasons"
        - "complexity: high"
        - "risk:review"
        - "bug"
      wanted: 
        - "type: feat"
      """
    Then the output is "result":
      """
      remove: 
        - "type: fix"
        - "needs: commit reasons"
        - "complexity: high"
      add: 
        - "type: feat"
      """

  Scenario: A label that only looks managed is not
    When I run "urn:urn-smith-tools:pr-summary:operation:label-plan" with:
      """
      current: 
        - "Type: feat"
        - "types: x"
      wanted: 
        - "type: feat"
      """
    Then the output is "result":
      """
      remove: []
      add: 
        - "type: feat"
      """

  Scenario: Nothing to change
    When I run "urn:urn-smith-tools:pr-summary:operation:label-plan" with:
      """
      current: 
        - "type: docs"
      wanted: 
        - "type: docs"
      """
    Then the output is "result":
      """
      remove: []
      add: []
      """
