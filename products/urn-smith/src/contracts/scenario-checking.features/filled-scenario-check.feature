Feature: filled-scenario-check
  Checks the rule filled-scenario.

  Scenario: An output step with a value
    When I run "urn:urn-smith:scenario-checking:operation:filled-scenario-check" with:
      """
      value:
        title: Two items
        line: 3
        when:
          kind: run
          line: 4
          operation: urn:acme:shop:operation:price
          input: 'amount: 2'
        then:
          line: 8
          kind: output
          output: cost
          expected: '4'
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A step that expects no value
    When I run "urn:urn-smith:scenario-checking:operation:filled-scenario-check" with:
      """
      value:
        title: Two items
        line: 3
        when:
          kind: run
          line: 4
          operation: urn:acme:shop:operation:price
          input: 'amount: 2'
        then:
          line: 8
          kind: no-value-output
          output: free
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An output step with an empty value
    When I check a "urn:urn-smith:scenario-checking:definition:scenario" with:
      """
      title: Two items
      line: 3
      when:
        kind: run
        line: 4
        operation: urn:acme:shop:operation:price
        input: 'amount: 2'
      then:
        line: 8
        kind: output
        output: cost
        expected: ''
      """
    Then the value is refused by "urn:urn-smith:scenario-checking:rule:filled-scenario"
