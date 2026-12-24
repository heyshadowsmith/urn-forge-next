Feature: rule-arguments-check
  True when no file of the set breaks the rule rule-arguments.

  Scenario: A minimum with no bound breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                - urn:urn-smith:core:rule:at-least-bound: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A minimum with its bound keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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

  Scenario: A minimum and an enum with their arguments keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - 1
                      - 2.5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An enum and a min-length on a string with their arguments keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            code:
              description: The code of the test
              intent: Gives the rules a place to apply
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - a
                      - b
                - urn:urn-smith:core:rule:at-least-characters:
                    count: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A minimum with an argument it does not take breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: 0
                    limit: 1
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A minimum whose bound is a string breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                - urn:urn-smith:core:rule:at-least-bound:
                    bound: zero
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An enum on a decimal whose choice is a string breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - one
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A rule at a place that does not fit, with an argument it does not take keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-bound:
                    limit: 0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A text and a flag of their types keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                text: string
                flag: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - text
                      - flag
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    text: a
                    flag: true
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

  Scenario: A text argument that is a number breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra: 1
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

  Scenario: A flag argument that is a text breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra: boolean
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra: yes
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

  Scenario: A list argument written as none keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra: none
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

  Scenario: A list argument that is a map breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra:
                      a: b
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

  Scenario: A list argument that is a text breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra: a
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

  Scenario: A list argument with an item of another type breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra:
                  urn:urn-smith:core:definition:list-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra:
                      - a
                      - 1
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

  Scenario: A map argument with values of its type keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra:
                  urn:urn-smith:core:definition:map-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra:
                      a: b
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

  Scenario: A map argument written as none keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra:
                  urn:urn-smith:core:definition:map-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra: none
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

  Scenario: A map argument that is a list breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra:
                  urn:urn-smith:core:definition:map-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra:
                      - a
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

  Scenario: A map argument with a value of another type breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra:
                  urn:urn-smith:core:definition:map-of:
                    t: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra:
                      a: 1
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

  Scenario: An object argument with each required property keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            page:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                title: string
                size: decimal
                lines: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - title
                      - size
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                extra: urn:acme:lab:definition:page
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra:
                      title: a
                      size: 1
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

  Scenario: An object argument that misses one required property breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            page:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                title: string
                size: decimal
                lines: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - title
                      - size
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                extra: urn:acme:lab:definition:page
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra:
                      title: a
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

  Scenario: An object argument with a property that it does not have breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            page:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                title: string
                size: decimal
                lines: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - title
                      - size
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                extra: urn:acme:lab:definition:page
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra:
                      title: a
                      size: 1
                      color: red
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

  Scenario: An object argument with a property of another type breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            page:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                title: string
                size: decimal
                lines: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - title
                      - size
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                extra: urn:acme:lab:definition:page
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra:
                      title: 1
                      size: 1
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

  Scenario: An object argument that is a text breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            page:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                title: string
                size: decimal
                lines: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - title
                      - size
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                extra: urn:acme:lab:definition:page
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra: a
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

  Scenario: An object argument with no required property that is a flag breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra: urn:acme:lab:definition:line
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra: true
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

  Scenario: An object argument whose definition also has a rule of this contract keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            page:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                title: string
                size: decimal
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - title
                      - size
                - urn:acme:lab:rule:sized: none
            sized-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: urn:acme:lab:definition:page
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
            kept-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                extra: urn:acme:lab:definition:page
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra:
                      title: a
                      size: 1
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
            sized:
              description: The value keeps the rule of the lab
              intent: Gives the scenario a rule
              applies-to:
                - object
              check: urn:acme:lab:operation:sized-check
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
            sized-check:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:sized-input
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

  Scenario: A union argument keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra: urn:acme:lab:definition:value
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra: a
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

  Scenario: An argument whose type is a type parameter that nothing sets keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
                value: decimal
                extra: t
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - value
                      - extra
            subject:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:kept:
                    extra: a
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
      true
      """

  Scenario: A maximum of 2.5 characters breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2.5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A minimum of -2 characters breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-least-characters:
                    count: -2
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A factor of 0 breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: 0
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A factor of 5 keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:multiple-of-factor:
                    factor: 5
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A decimal argument with more digits than its type takes breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:cents
              rules: none
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit: 1.505
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: A text argument within the length of its type keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:code
              rules: none
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit: OK
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: A text argument none that is too long breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:code
              rules: none
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit: none
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: A list argument with an item that is too long breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:list
              rules: none
            list:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:lab:definition:code
              rules:
                - urn:urn-smith:core:rule:at-most-items:
                    count: 1
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit:
                      - LONG
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: A list argument with one short item keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:list
              rules: none
            list:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:lab:definition:code
              rules:
                - urn:urn-smith:core:rule:at-most-items:
                    count: 1
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit:
                      - OK
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: A list argument with too many items breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:list
              rules: none
            list:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: urn:acme:lab:definition:code
              rules:
                - urn:urn-smith:core:rule:at-most-items:
                    count: 1
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit:
                      - OK
                      - NO
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: A list argument written as none that needs an item breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:list
              rules: none
            list:
              description: A part of the lab
              intent: Gives the scenario a part
              type: array
              type-parameters: none
              items: string
              rules:
                - urn:urn-smith:core:rule:at-least-items:
                    count: 1
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit: none
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: A map argument with a key that is too long breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:rates
              rules: none
            rates:
              description: A part of the lab
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: urn:acme:lab:definition:code
              values: urn:acme:lab:definition:cents
              rules: none
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit:
                      long: 1
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: A map argument with a value of too many digits breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:rates
              rules: none
            rates:
              description: A part of the lab
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: urn:acme:lab:definition:code
              values: urn:acme:lab:definition:cents
              rules: none
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit:
                      ok: 1.505
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: A map argument with a short key and a value of 2 digits keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:rates
              rules: none
            rates:
              description: A part of the lab
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: urn:acme:lab:definition:code
              values: urn:acme:lab:definition:cents
              rules: none
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit:
                      ok: 1.25
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: A map argument written as none that needs an entry breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:rates
              rules: none
            rates:
              description: A part of the lab
              intent: Gives the scenario a part
              type: map
              type-parameters: none
              keys: string
              values: decimal
              rules:
                - urn:urn-smith:core:rule:at-least-entries:
                    count: 1
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit: none
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: An object argument with a property of too many digits breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:box
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                size: urn:acme:lab:definition:cents
                code: urn:acme:lab:definition:code
              rules: none
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit:
                      size: 1.505
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: An object argument with properties that keep their rules keeps rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: urn:acme:lab:definition:box
              rules: none
            box:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                size: urn:acme:lab:definition:cents
                code: urn:acme:lab:definition:code
              rules: none
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit:
                      size: 1.5
                      code: OK
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:fits-input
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

  Scenario: An argument whose type parameter is filled with a decimal of 2 digits breaks rule-arguments
    When I run "urn:urn-smith:contract-checking:operation:rule-arguments-check" with:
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
            cents:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-fraction-digits:
                    digits: 2
            code:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:at-most-characters:
                    count: 2
            fits-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                value: decimal
                limit: decimal
              rules: none
            any-input:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters:
                t: any
              properties:
                value: decimal
                limit: t
              rules: none
            v:
              description: A part of the lab
              intent: Gives the scenario a part
              type: decimal
              type-parameters: none
              rules:
                - urn:acme:lab:rule:fits:
                    limit: 1.505
          rules:
            fits:
              description: A part of the lab
              intent: Gives the scenario a part
              applies-to:
                - decimal
              check: urn:acme:lab:operation:fits-check
              failure-message: Must fit
              fix: Change the value
              severity: error
          operations:
            fits-check:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input:
                urn:acme:lab:definition:any-input:
                  t: urn:acme:lab:definition:cents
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
