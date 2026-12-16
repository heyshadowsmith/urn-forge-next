Feature: guarded-read-check
  True when no file of the set breaks the rule guarded-read.

  Scenario: A read of an optional property with no guard breaks guarded-read
    When I run "urn:urn-smith:contract-checking:operation:guarded-read-check" with:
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
            urn:urn-smith:core: 0.1.0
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
                - urn:urn-smith:core:rule:required:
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
                urn:urn-smith:core:operation:length:
                  text:
                    path: input.note
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A read of an optional property after its has guard keeps guarded-read
    When I run "urn:urn-smith:contract-checking:operation:guarded-read-check" with:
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
            urn:urn-smith:core: 0.1.0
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
                - urn:urn-smith:core:rule:required:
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
                urn:urn-smith:core:operation:if:
                  condition:
                    urn:urn-smith:core:operation:has:
                      value:
                        path: input.note
                  then:
                    urn:urn-smith:core:operation:length:
                      text:
                        path: input.note
                  else:
                    decimal: 0
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A has guard on the left of and keeps guarded-read
    When I run "urn:urn-smith:contract-checking:operation:guarded-read-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
                note: string
              rules:
                - urn:urn-smith:core:rule:required:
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
                urn:urn-smith:core:operation:and:
                  left:
                    urn:urn-smith:core:operation:has:
                      value:
                        path: input.note
                  right:
                    urn:urn-smith:core:operation:equals:
                      left:
                        path: input.note
                      right:
                        string: rush
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A read in the else of its has guard breaks guarded-read
    When I run "urn:urn-smith:contract-checking:operation:guarded-read-check" with:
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
            urn:urn-smith:core: 0.1.0
          definitions:
            order:
              description: The order of the scenario
              intent: Gives the body a value to read
              type: object
              type-parameters: none
              properties:
                total: decimal
                note: string
              rules:
                - urn:urn-smith:core:rule:required:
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
                urn:urn-smith:core:operation:if:
                  condition:
                    urn:urn-smith:core:operation:has:
                      value:
                        path: input.note
                  then:
                    decimal: 0
                  else:
                    urn:urn-smith:core:operation:length:
                      text:
                        path: input.note
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A read of a variant property with no guard breaks guarded-read
    When I run "urn:urn-smith:contract-checking:operation:guarded-read-check" with:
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
            urn:urn-smith:core: 0.1.0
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
                - urn:urn-smith:core:rule:required:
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
                - urn:urn-smith:core:rule:required:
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
                - urn:urn-smith:core:rule:required:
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
                path: input.shape.radius
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A read of a variant property after its variant guard keeps guarded-read
    When I run "urn:urn-smith:contract-checking:operation:guarded-read-check" with:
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
            urn:urn-smith:core: 0.1.0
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
                - urn:urn-smith:core:rule:required:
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
                - urn:urn-smith:core:rule:required:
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
                - urn:urn-smith:core:rule:required:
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
                urn:urn-smith:core:operation:if:
                  condition:
                    urn:urn-smith:core:operation:equals:
                      left:
                        urn:urn-smith:core:operation:variant:
                          value:
                            path: input.shape
                      right:
                        string: circle
                  then:
                    path: input.shape.radius
                  else:
                    decimal: 0
      """
    Then the output is "result":
      """
      true
      """
