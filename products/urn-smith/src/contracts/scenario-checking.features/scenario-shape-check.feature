Feature: scenario-shape-check
  Checks the rule scenario-shape.

  Scenario: A run with an input and an output with its value
    When I run "urn:urn-smith:scenario-checking:operation:scenario-shape-check" with:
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

  Scenario: A run with an output that has no value
    When I run "urn:urn-smith:scenario-checking:operation:scenario-shape-check" with:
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

  Scenario: A check with a refused value
    When I run "urn:urn-smith:scenario-checking:operation:scenario-shape-check" with:
      """
      value:
        title: Two items
        line: 3
        when:
          kind: check
          line: 4
          definition: urn:acme:shop:definition:amount
          value: '1.5'
        then:
          line: 8
          kind: value-refused
          rule: urn:acme:shop:rule:even
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A run with no doc string
    When I check a "urn:urn-smith:scenario-checking:definition:scenario" with:
      """
      title: Two items
      line: 3
      when:
        kind: run
        line: 4
        operation: urn:acme:shop:operation:price
      then:
        line: 8
        kind: output
        output: cost
        expected: '4'
      """
    Then the value is refused by "urn:urn-smith:scenario-checking:rule:scenario-shape"

  Scenario: A check with no doc string
    When I check a "urn:urn-smith:scenario-checking:definition:scenario" with:
      """
      title: Two items
      line: 3
      when:
        kind: check
        line: 4
        definition: urn:acme:shop:definition:amount
      then:
        line: 8
        kind: value-refused
        rule: urn:acme:shop:rule:even
      """
    Then the value is refused by "urn:urn-smith:scenario-checking:rule:scenario-shape"

  Scenario: An output step with no doc string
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
      """
    Then the value is refused by "urn:urn-smith:scenario-checking:rule:scenario-shape"

  Scenario: A check followed by an output
    When I check a "urn:urn-smith:scenario-checking:definition:scenario" with:
      """
      title: Two items
      line: 3
      when:
        kind: check
        line: 4
        definition: urn:acme:shop:definition:amount
        value: '1.5'
      then:
        line: 8
        kind: output
        output: cost
        expected: '4'
      """
    Then the value is refused by "urn:urn-smith:scenario-checking:rule:scenario-shape"

  Scenario: A run followed by a refused value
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
        kind: value-refused
        rule: urn:acme:shop:rule:even
      """
    Then the value is refused by "urn:urn-smith:scenario-checking:rule:scenario-shape"
