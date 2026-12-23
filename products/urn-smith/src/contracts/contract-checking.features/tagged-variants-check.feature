Feature: tagged-variants-check
  True when no file of the set breaks the rule tagged-variants.

  Scenario: A variant that has a property kind breaks tagged-variants
    When I run "urn:urn-smith:contract-checking:operation:tagged-variants-check" with:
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
            card:
              description: The card of the scenario
              intent: Gives the scenario a card
              type-parameters: none
              type: object
              properties:
                kind: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - kind
            payment:
              description: The payment of the scenario
              intent: Gives the scenario a payment
              type-parameters: none
              type: union
              variants:
                card: urn:acme:billing:definition:card
                cash: urn:acme:billing:definition:card
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Variants that are objects with no property kind keeps tagged-variants
    When I run "urn:urn-smith:contract-checking:operation:tagged-variants-check" with:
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
            card:
              description: The card of the scenario
              intent: Gives the scenario a card
              type-parameters: none
              type: object
              properties:
                number: string
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - number
            payment:
              description: The payment of the scenario
              intent: Gives the scenario a payment
              type-parameters: none
              type: union
              variants:
                card: urn:acme:billing:definition:card
                cash: urn:acme:billing:definition:card
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A variant that is not an object breaks tagged-variants
    When I run "urn:urn-smith:contract-checking:operation:tagged-variants-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: A domain of the test
            intent: Gives the test a contract
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            circle:
              description: The circle of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - radius
              type: object
              properties:
                radius: decimal
            square:
              description: The square of the test
              intent: Gives the test a definition
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - side
              type: object
              properties:
                side: decimal
                kind: string
            shape:
              description: The shape of the test
              intent: Gives the test a definition
              type-parameters: none
              rules: none
              type: union
              variants:
                circle: urn:acme:billing:definition:circle
                label: string
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union of a text and a number breaks tagged-variants
    When I run "urn:urn-smith:contract-checking:operation:tagged-variants-check" with:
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
            value:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                text: string
                number: decimal
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A variant that names no part keeps tagged-variants
    When I run "urn:urn-smith:contract-checking:operation:tagged-variants-check" with:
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
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            value:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                line: urn:acme:lab:definition:line
                page: urn:acme:lab:definition:page
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A variant that is a union breaks tagged-variants
    When I run "urn:urn-smith:contract-checking:operation:tagged-variants-check" with:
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
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            inner:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                line: urn:acme:lab:definition:line
                page: urn:acme:lab:definition:line
              rules: none
            outer:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              variants:
                line: urn:acme:lab:definition:line
                inner: urn:acme:lab:definition:inner
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A variant that is a type parameter breaks tagged-variants
    When I run "urn:urn-smith:contract-checking:operation:tagged-variants-check" with:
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
            either:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters:
                a: any
                b: any
              variants:
                a: a
                b: b
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union that leaves out its tag keeps tagged-variants
    When I run "urn:urn-smith:contract-checking:operation:tagged-variants-check" with:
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
            value:
              description: A part of the lab
              intent: Gives the scenario a part
              type: union
              type-parameters: none
              untagged: true
              variants:
                text: string
                flag: boolean
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
