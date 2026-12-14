Feature: known-property-check
  True when no file of the set breaks the rule known-property.

  Scenario: A path to a property that the input lacks breaks known-property
    When I run "urn:urn-forge:contract-checking:operation:known-property-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
          definitions:
            invoice:
              description: The invoice of the scenario
              intent: Gives the scenario a invoice
              type-parameters: none
              type: object
              properties:
                total: decimal
                note: string
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
          rules: none
          operations:
            total:
              description: Works out a value of an invoice
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:invoice
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                path: input.totl
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A path to a property of the input keeps known-property
    When I run "urn:urn-forge:contract-checking:operation:known-property-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
          definitions:
            invoice:
              description: The invoice of the scenario
              intent: Gives the scenario a invoice
              type-parameters: none
              type: object
              properties:
                total: decimal
                note: string
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
          rules: none
          operations:
            total:
              description: Works out a value of an invoice
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:invoice
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                path: input.total
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A path past a decimal breaks known-property
    When I run "urn:urn-forge:contract-checking:operation:known-property-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
          definitions:
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
          rules: none
          operations:
            total:
              description: Works out a value of an order
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                path: input.total.amount
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A property of the other variant after a variant guard breaks known-property
    When I run "urn:urn-forge:contract-checking:operation:known-property-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses:
            urn:urn-forge:core: 0.1.0
          definitions:
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
                shape: urn:acme:billing:definition:shape
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
                      - shape
            shape:
              description: The shape of the scenario
              intent: Gives the body a union to read
              type: union
              type-parameters: none
              variants:
                circle: urn:acme:billing:definition:circle
                square: urn:acme:billing:definition:square
              tag: kind
              rules: none
            circle:
              description: The circle of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                radius: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - radius
            square:
              description: The square of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                side: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - side
          rules: none
          operations:
            total:
              description: Works out a value of an order
              intent: Gives the scenario a body to check
              type-parameters: none
              input: urn:acme:billing:definition:order
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-forge:core:operation:if:
                  condition:
                    urn:urn-forge:core:operation:equals:
                      left:
                        urn:urn-forge:core:operation:variant:
                          value:
                            path: input.shape
                      right:
                        string: circle
                  then:
                    path: input.shape.side
                  else:
                    decimal: 0
      """
    Then the output is "result":
      """
      false
      """
