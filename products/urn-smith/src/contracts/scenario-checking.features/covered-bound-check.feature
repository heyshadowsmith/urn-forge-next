Feature: covered-bound-check
  Checks the rule covered-bound.

  Scenario: A scenario at each limit has no problem
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-least-bound
              bound: '0.5'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 2500.00'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Top-up 2'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 0.5'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A limit that no scenario reaches breaks the rule
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-least-bound
              bound: '0.5'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 1000'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Top-up 2'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 0.5'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: The least number needs a scenario too
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-least-bound
              bound: '0.5'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 2500'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A number in an item of a list reaches the limit
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'lines'
                    - '*'
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      lines:'
            - '        - amount: 1'
            - '        - amount: 2500'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A number at another place of the input does not reach the limit
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 1'
            - '      other: 2500'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A text with the same digits does not reach the limit
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: "2500"'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An empty value at the place does not reach the limit
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount:'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An input that has no value at the place does not reach the limit
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'card'
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      card:'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
            - '  Scenario: Top-up 2'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      card: 2500'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An input that is the number itself reaches the limit
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path: []
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      2500'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A run that fails does not reach the limit
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
        texts:
          cards.features/top-up.feature:
            - 'Feature: top-up'
            - ''
            - '  Scenario: Top-up 1'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 2500'
            - '      """'
            - '    Then the run fails'
            - ''
            - '  Scenario: Top-up 2'
            - '    When I run "urn:acme:cards:operation:top-up" with:'
            - '      """'
            - '      amount: 1'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      1'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An operation with no scenario yet is a problem of another rule only
    When I run "urn:urn-smith:scenario-checking:operation:covered-bound-check" with:
      """
      value:
        facts:
          contract: cards.contract.yaml
          operations:
            - urn: urn:acme:cards:operation:top-up
              input:
                - 'amount: <amount>'
              outputs:
                - name: result
                  valued: true
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
          bounds:
            - definition: urn:acme:cards:definition:amount
              rule: urn:urn-smith:core:rule:at-most-bound
              bound: '2500'
              places:
                - operation: urn:acme:cards:operation:top-up
                  path:
                    - 'amount'
        texts: {}
      """
    Then the output is "result":
      """
      true
      """
