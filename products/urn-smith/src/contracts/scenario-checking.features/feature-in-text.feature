Feature: feature-in-text
  The feature that a file holds, with the line, the name and the doc string of each step.

  Scenario: Each step keeps its line, its name and its value
    When I run "urn:urn-smith:scenario-checking:operation:feature-in-text" with:
      """
      facts:
        contract: shop.contract.yaml
        operations:
          - urn: urn:acme:shop:operation:price
            input:
              - 'amount: <amount>'
              - 'member: <boolean>'
            outputs:
              - name: cost
                valued: true
              - name: free
                valued: false
        used: []
        definitions:
          - urn:acme:shop:definition:amount
        rules: []
        refusals:
          - urn:acme:shop:rule:even
        conditions: []
        checks: []
      lines:
        - 'Feature: price'
        - ''
        - '  Scenario: Two items cost 4'
        - '    When I run "urn:acme:shop:operation:price" with:'
        - '      """'
        - '      amount: 2'
        - '      """'
        - '    Then the output is "cost":'
        - '      """'
        - '      4'
        - '      """'
        - ''
        - '  Scenario: No item is free'
        - '    When I run "urn:acme:shop:operation:price" with:'
        - '      """'
        - '      amount: 0'
        - '      """'
        - '    Then the output is "free"'
        - ''
        - '  Scenario: V'
        - '    When I check a "urn:acme:shop:definition:amount" with:'
        - '      """'
        - '      1.5'
        - '      """'
        - '    Then the value is refused by "urn:acme:shop:rule:even"'
        - ''
        - '  Scenario: I'
        - '    When I run "urn:acme:shop:operation:price" with:'
        - '      """'
        - '      amount: 2'
        - '      """'
        - '    Then the input is refused by "urn:acme:shop:rule:even"'
        - ''
        - '  Scenario: F'
        - '    When I run "urn:acme:shop:operation:price" with:'
        - '      """'
        - '      amount: 2'
        - '      """'
        - '    Then the run fails'
        - ''
        - '  Scenario: R'
        - '    When I run "urn:acme:shop:operation:price" with:'
        - '      """'
        - '      amount: 2'
        - '      """'
        - '    Then the run fails with the reason "no stock"'
        - ''
      """
    Then the output is "result":
      """
      feature:
        name: price
        scenarios:
          - title: Two items cost 4
            line: 3
            when:
              kind: run
              line: 4
              operation: urn:acme:shop:operation:price
              input: 'amount: 2'
            then:
              kind: output
              line: 8
              output: cost
              expected: '4'
          - title: No item is free
            line: 13
            when:
              kind: run
              line: 14
              operation: urn:acme:shop:operation:price
              input: 'amount: 0'
            then:
              kind: no-value-output
              line: 18
              output: free
          - title: V
            line: 20
            when:
              kind: check
              line: 21
              definition: urn:acme:shop:definition:amount
              value: '1.5'
            then:
              kind: value-refused
              line: 25
              rule: urn:acme:shop:rule:even
          - title: I
            line: 27
            when:
              kind: run
              line: 28
              operation: urn:acme:shop:operation:price
              input: 'amount: 2'
            then:
              kind: input-refused
              line: 32
              rule: urn:acme:shop:rule:even
          - title: F
            line: 34
            when:
              kind: run
              line: 35
              operation: urn:acme:shop:operation:price
              input: 'amount: 2'
            then:
              kind: fails
              line: 39
          - title: R
            line: 41
            when:
              kind: run
              line: 42
              operation: urn:acme:shop:operation:price
              input: 'amount: 2'
            then:
              kind: fails
              line: 46
              reason: no stock
      """

  Scenario: A doc string loses the indent of its first line, and keeps the indent below it
    When I run "urn:urn-smith:scenario-checking:operation:feature-in-text" with:
      """
      facts:
        contract: shop.contract.yaml
        operations:
          - urn: urn:acme:shop:operation:price
            input:
              - 'amount: <amount>'
              - 'member: <boolean>'
            outputs:
              - name: cost
                valued: true
              - name: free
                valued: false
        used: []
        definitions:
          - urn:acme:shop:definition:amount
        rules: []
        refusals: []
        conditions: []
        checks: []
      lines:
        - '  Feature:  price '
        - '  Scenario:  Deep  '
        - '    When I run "urn:acme:shop:operation:price" with:'
        - '      """'
        - '      amount:'
        - '        deep: 2'
        - '    # less'
        - '	# tab'
        - ''
        - '      """'
        - '    Then the output is "cost":'
        - '        """'
        - '      4'
        - '          5'
        - '      """'
      """
    Then the output is "result":
      """
      feature:
        name: price
        scenarios:
          - title: Deep
            line: 2
            when:
              kind: run
              line: 3
              operation: urn:acme:shop:operation:price
              input: |
                amount:
                  deep: 2
                # less
                # tab
            then:
              kind: output
              line: 11
              output: cost
              expected: |-
                4
                  5
      """

  Scenario: A scenario with a problem is left out
    When I run "urn:urn-smith:scenario-checking:operation:feature-in-text" with:
      """
      facts:
        contract: shop.contract.yaml
        operations:
          - urn: urn:acme:shop:operation:price
            input:
              - 'amount: <amount>'
              - 'member: <boolean>'
            outputs:
              - name: cost
                valued: true
              - name: free
                valued: false
        used: []
        definitions:
          - urn:acme:shop:definition:amount
        rules: []
        refusals: []
        conditions: []
        checks: []
      lines:
        - 'Feature: price'
        - ''
        - '  Scenario: Empty'
        - ''
        - '  Scenario: Two items cost 4'
        - '    When I run "urn:acme:shop:operation:price" with:'
        - '      """'
        - '      amount: 2'
        - '      """'
        - '    Then the output is "cost":'
        - '      """'
        - '      4'
        - '      """'
        - ''
      """
    Then the output is "result":
      """
      feature:
        name: price
        scenarios:
          - title: Two items cost 4
            line: 5
            when:
              kind: run
              line: 6
              operation: urn:acme:shop:operation:price
              input: 'amount: 2'
            then:
              kind: output
              line: 10
              output: cost
              expected: '4'
      """

  Scenario: A file whose scenarios all have a problem holds no feature
    When I run "urn:urn-smith:scenario-checking:operation:feature-in-text" with:
      """
      facts:
        contract: shop.contract.yaml
        operations:
          - urn: urn:acme:shop:operation:price
            input:
              - 'amount: <amount>'
              - 'member: <boolean>'
            outputs:
              - name: cost
                valued: true
              - name: free
                valued: false
        used: []
        definitions:
          - urn:acme:shop:definition:amount
        rules: []
        refusals: []
        conditions: []
        checks: []
      lines:
        - 'Feature: price'
        - ''
        - '  Scenario: Hole'
        - '    When I run "urn:acme:shop:operation:price" with:'
        - '      """'
        - '      '
        - '      """'
        - '    Then the output is "cost":'
        - '      """'
        - '      4'
        - '      """'
        - ''
      """
    Then the output is "result":
      """
      {}
      """

  Scenario: A file with one scenario without steps holds no feature
    When I run "urn:urn-smith:scenario-checking:operation:feature-in-text" with:
      """
      facts:
        contract: shop.contract.yaml
        operations:
          - urn: urn:acme:shop:operation:price
            input:
              - 'amount: <amount>'
              - 'member: <boolean>'
            outputs:
              - name: cost
                valued: true
              - name: free
                valued: false
        used: []
        definitions:
          - urn:acme:shop:definition:amount
        rules: []
        refusals: []
        conditions: []
        checks: []
      lines:
        - 'Feature: price'
        - ''
        - '  Scenario: Empty'
        - ''
      """
    Then the output is "result":
      """
      {}
      """

  Scenario: An empty file holds no feature
    When I run "urn:urn-smith:scenario-checking:operation:feature-in-text" with:
      """
      facts:
        contract: shop.contract.yaml
        operations:
          - urn: urn:acme:shop:operation:price
            input:
              - 'amount: <amount>'
              - 'member: <boolean>'
            outputs:
              - name: cost
                valued: true
              - name: free
                valued: false
        used: []
        definitions:
          - urn:acme:shop:definition:amount
        rules: []
        refusals: []
        conditions: []
        checks: []
      lines:
        - ''
      """
    Then the output is "result":
      """
      {}
      """

  Scenario: A scenario that expects a change of state that is not listed is not part of the feature
    When I run "urn:urn-smith:scenario-checking:operation:feature-in-text" with:
      """
      facts:
        contract: doors.contract.yaml
        operations:
          - urn: urn:acme:doors:operation:open-door
            input:
              - 'name: <string>'
              - 'status: <status>'
              - 'lock: <lock>'
            outputs:
              - name: stuck
                valued: false
              - name: refused
                valued: false
              - name: done
                valued: true
            states:
              - lifecycle: urn:acme:doors:lifecycle:status
                output: done
                property: status
                states:
                  - closed
                  - open
                  - removed
                transitions:
                  - from:
                      - closed
                    to:
                      - open
        used: []
        definitions: []
        rules: []
        refusals: []
        conditions: []
        checks: []
      lines:
        - 'Feature: open-door'
        - ''
        - '  Scenario: A closed door opens'
        - '    When I run "urn:acme:doors:operation:open-door" with:'
        - '      """'
        - '      name: front'
        - '      status: closed'
        - '      lock: locked'
        - '      """'
        - '    Then the output is "done":'
        - '      """'
        - '      name: front'
        - '      status: open'
        - '      lock: locked'
        - '      """'
        - ''
        - '  Scenario: A removed door opens'
        - '    When I run "urn:acme:doors:operation:open-door" with:'
        - '      """'
        - '      name: front'
        - '      status: removed'
        - '      lock: locked'
        - '      """'
        - '    Then the output is "done":'
        - '      """'
        - '      name: front'
        - '      status: open'
        - '      lock: locked'
        - '      """'
        - ''
      """
    Then the output is "result":
      """
      feature:
        name: open-door
        scenarios:
          - title: A closed door opens
            line: 3
            when:
              kind: run
              line: 4
              operation: urn:acme:doors:operation:open-door
              input: |-
                name: front
                status: closed
                lock: locked
            then:
              kind: output
              line: 10
              output: done
              expected: |-
                name: front
                status: open
                lock: locked
      """
