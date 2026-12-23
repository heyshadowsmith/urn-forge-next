Feature: listed-place-check
  True when no file of the set breaks the rule listed-place.

  Scenario: A rule for decimals on a string breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            label:
              description: The label of the scenario
              intent: Gives the scenario a label
              type-parameters: none
              type: string
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for decimals on a decimal keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the scenario
              intent: Gives the scenario a amount
              type-parameters: none
              type: decimal
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A unique-items on a decimal breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:distinct-items: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule of this contract on a kind it lists keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            value-input:
              description: The value-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                value: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - floor
            output-input:
              description: The output-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
                      - output
                      - floor
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:billing:rule:positive:
                    floor: 0
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a rule of its own
              applies-to:
                - decimal
              check: urn:acme:billing:operation:value-check
              failure-message: Must be more than {floor}
              fix: Use a value more than {floor}
              severity: error
          operations:
            value-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:value-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule of this contract for outputs on an output keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            value-input:
              description: The value-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                value: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - floor
            output-input:
              description: The output-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
                      - output
                      - floor
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules: none
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a rule of its own
              applies-to:
                - output
              check: urn:acme:billing:operation:output-check
              failure-message: Must be more than {floor}
              fix: Use a value more than {floor}
              severity: error
          operations:
            output-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:output-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            pay:
              description: An operation of the test
              intent: Uses the rule of the test
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: decimal
                    rules:
                      - urn:acme:billing:rule:positive:
                          floor: 0
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule of this contract on a kind it does not list breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            value-input:
              description: The value-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                value: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - floor
            output-input:
              description: The output-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
                      - output
                      - floor
            box:
              description: The box of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                side: decimal
              rules:
                - urn:acme:billing:rule:positive:
                    floor: 0
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a rule of its own
              applies-to:
                - object
              check: urn:acme:billing:operation:value-check
              failure-message: Must be more than {floor}
              fix: Use a value more than {floor}
              severity: error
          operations:
            value-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:value-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for outputs whose check takes no output breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The invoices of a customer
            intent: Bills each customer once for each order
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            value-input:
              description: The value-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                value: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - floor
            output-input:
              description: The output-input of the test
              intent: Gives the rules a place to apply
              type: object
              type-parameters: none
              properties:
                input: decimal
                output: decimal
                floor: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
                      - output
                      - floor
            amount:
              description: The amount of the test
              intent: Gives the rules a place to apply
              type: decimal
              type-parameters: none
              rules: none
          rules:
            positive:
              description: A rule of the test
              intent: Gives the test a rule of its own
              applies-to:
                - output
              check: urn:acme:billing:operation:value-check
              failure-message: Must be more than {floor}
              fix: Use a value more than {floor}
              severity: error
          operations:
            value-check:
              description: A check of the test
              intent: Checks the rule of the test
              type-parameters: none
              input: urn:acme:billing:definition:value-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            pay:
              description: An operation of the test
              intent: Uses the rule of the test
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: decimal
                    rules:
                      - urn:acme:billing:rule:positive:
                          floor: 0
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A use of a rule that only the parse enforces breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules:
                - urn:urn-smith:core:rule:known-key: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule whose check takes a missing definition keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - string
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:crate
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule on an output whose check takes only the input breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                input: urn:acme:lab:definition:line
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - output
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:kept-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: decimal
                    rules:
                      - urn:acme:lab:rule:kept: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule that lists only numbers on a text that its check accepts breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                value: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - decimal
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters:
                t: any
              input:
                urn:acme:lab:definition:kept-input:
                  t: t
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for numbers on a type parameter that can be a text breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                value: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: t
              type-parameters:
                t:
                  - decimal
                  - string
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - decimal
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters:
                t: any
              input:
                urn:acme:lab:definition:kept-input:
                  t: t
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for one object on another object breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:lab:definition:line
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - object
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:kept-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for a box of texts on a box of numbers breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value:
                  urn:acme:lab:definition:box:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type:
                urn:acme:lab:definition:box:
                  t: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - object
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:kept-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for a box of texts on a box of texts keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value:
                  urn:acme:lab:definition:box:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type:
                urn:acme:lab:definition:box:
                  t: string
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - object
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:kept-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule for a box with no type argument on a box of numbers keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:lab:definition:box
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type:
                urn:acme:lab:definition:box:
                  t: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - object
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:kept-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule for a box of texts on a definition that narrows a missing one keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value:
                  urn:acme:lab:definition:box:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:crate
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - object
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:kept-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule for a missing definition on a text keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:lab:definition:crate
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - string
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:kept-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule that needs one type for input and output on another output breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                input: t
                output: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
                      - output
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - output
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters:
                t: any
              input:
                urn:acme:lab:definition:kept-input:
                  t: t
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: decimal
                    rules:
                      - urn:acme:lab:rule:kept: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule that needs one type for input and output on the same output keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                input: t
                output: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - input
                      - output
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - output
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters:
                t: any
              input:
                urn:acme:lab:definition:kept-input:
                  t: t
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: urn:acme:lab:definition:line
                    rules:
                      - urn:acme:lab:rule:kept: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule whose check takes only numbers on a type parameter that can be a text breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                value: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: t
              type-parameters:
                t:
                  - decimal
                  - string
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - decimal
                - string
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters:
                t:
                  - decimal
              input:
                urn:acme:lab:definition:kept-input:
                  t: t
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for unions on a union keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:lab:definition:subject
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                line: urn:acme:lab:definition:line
                page: urn:acme:lab:definition:line
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - union
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:kept-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule for unions on a text breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                item: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - item
            value:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                line: urn:acme:lab:definition:line
                page: urn:acme:lab:definition:line
              rules: none
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:lab:definition:value
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept: none
          rules:
            kept:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - union
                - string
              check: urn:acme:lab:operation:kept-check
              failure-message: Must keep the rule
              fix: Change the value
              severity: error
          operations:
            kept-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:kept-input
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for maps on a map keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            names:
              description: A part of the lab
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules:
                - urn:urn-smith:core:rule:at-least-entries:
                    count: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule for maps on a list breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            names:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: decimal
              rules:
                - urn:urn-smith:core:rule:at-least-entries:
                    count: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule for lists on a list of the list itself keeps listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            names:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:lab:definition:names
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A rule for lists on a text breaks listed-place
    When I run "urn:urn-smith:contract-checking:operation:listed-place-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The lab of a customer
            intent: Gives the scenario a contract to check
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            names:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """
