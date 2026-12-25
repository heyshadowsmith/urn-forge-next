Feature: filled-input-check
  Checks the rule filled-input.

  Scenario: A run with an input
    When I run "urn:urn-smith:scenario-checking:operation:filled-input-check" with:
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

  Scenario: A run with an empty input
    When I check a "urn:urn-smith:scenario-checking:definition:scenario" with:
      """
      title: Two items
      line: 3
      when:
        kind: run
        line: 4
        operation: urn:acme:shop:operation:price
        input: ''
      then:
        line: 8
        kind: output
        output: cost
        expected: '4'
      """
    Then the value is refused by "urn:urn-smith:scenario-checking:rule:filled-input"

  Scenario: A check with an empty value
    When I check a "urn:urn-smith:scenario-checking:definition:scenario" with:
      """
      title: Two items
      line: 3
      when:
        kind: check
        line: 4
        definition: urn:acme:shop:definition:amount
        value: ''
      then:
        line: 8
        kind: value-refused
        rule: urn:acme:shop:rule:even
      """
    Then the value is refused by "urn:urn-smith:scenario-checking:rule:filled-input"
