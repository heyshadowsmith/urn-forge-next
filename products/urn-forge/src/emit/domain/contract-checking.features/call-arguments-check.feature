Feature: call-arguments-check
  True when no file of the set breaks the rule call-arguments.

  Scenario: A call to add with no right breaks call-arguments
    When I run "urn:urn-forge:contract-checking:operation:call-arguments-check" with:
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
                urn:urn-forge:core:operation:add:
                  left:
                    decimal: 1
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A call to add with left and right keeps call-arguments
    When I run "urn:urn-forge:contract-checking:operation:call-arguments-check" with:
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
                urn:urn-forge:core:operation:add:
                  left:
                    decimal: 1
                  right:
                    decimal: 2
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A call with a name that its input does not have breaks call-arguments
    When I run "urn:urn-forge:contract-checking:operation:call-arguments-check" with:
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
                urn:urn-forge:core:operation:add:
                  left:
                    decimal: 1
                  right:
                    decimal: 2
                  extra:
                    decimal: 3
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A function that binds a name its call does not give breaks call-arguments
    When I run "urn:urn-forge:contract-checking:operation:call-arguments-check" with:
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
                lines:
                  urn:urn-forge:core:definition:list-of:
                    t: decimal
              rules:
                - urn:urn-forge:core:rule:required:
                    properties:
                      - total
                      - lines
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
                urn:urn-forge:core:operation:sum:
                  list:
                    path: input.lines
                  of:
                    each:
                      thing: line
                    gives:
                      decimal: 1
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A make with a property that the definition does not have breaks call-arguments
    When I run "urn:urn-forge:contract-checking:operation:call-arguments-check" with:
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
                    value: urn:acme:billing:definition:circle
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-forge:core:operation:make:
                  definition: urn:acme:billing:definition:circle
                  properties:
                    size:
                      decimal: 1
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A has guard on a required property breaks call-arguments
    When I run "urn:urn-forge:contract-checking:operation:call-arguments-check" with:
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
                    value: boolean
                    rules: none
                    when: always
              rules: none
              body:
                urn:urn-forge:core:operation:has:
                  value:
                    path: input.total
      """
    Then the output is "result":
      """
      false
      """
