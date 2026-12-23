Feature: condition-fits-operation-check
  True when no file of the set breaks the rule condition-fits-operation.

  Scenario: A condition with the same input and one boolean keeps condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules: none
          operations:
            pay:
              description: Pays an amount
              intent: Gives the scenario an operation with two outputs
              type-parameters: none
              input: decimal
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:billing:operation:is-refused
                - paid:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            is-refused:
              description: Tells whether pay refuses the amount
              intent: Gives the scenario a condition to check
              type-parameters: none
              input: decimal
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

  Scenario: A condition with another input breaks condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules: none
          operations:
            pay:
              description: Pays an amount
              intent: Gives the scenario an operation with two outputs
              type-parameters: none
              input: decimal
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:billing:operation:is-refused
                - paid:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            is-refused:
              description: Tells whether pay refuses the amount
              intent: Gives the scenario a condition to check
              type-parameters: none
              input: string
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

  Scenario: A condition that gives a decimal breaks condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
      """
      value:
        billing.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules: none
          operations:
            pay:
              description: Pays an amount
              intent: Gives the scenario an operation with two outputs
              type-parameters: none
              input: decimal
              outputs:
                - refused:
                    value: none
                    rules: none
                    when: urn:acme:billing:operation:is-refused
                - paid:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            is-refused:
              description: Tells whether pay refuses the amount
              intent: Gives the scenario a condition to check
              type-parameters: none
              input: decimal
              outputs:
                - result:
                    value: decimal
                    rules: none
                    when: always
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A condition whose input narrows the input of the operation breaks condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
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
            crate:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:line
              type-parameters: none
              rules: none
          rules: none
          operations:
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - light:
                    value: none
                    rules: none
                    when: urn:acme:lab:operation:is-light
                - heavy:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            is-light:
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
      false
      """

  Scenario: A condition with two outputs breaks condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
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
            crate:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:line
              type-parameters: none
              rules: none
          rules: none
          operations:
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - light:
                    value: none
                    rules: none
                    when: urn:acme:lab:operation:is-light
                - heavy:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            is-light:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - result:
                    value: boolean
                    rules: none
                    when: urn:acme:lab:operation:is-heavy
                - other:
                    value: boolean
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A condition with another type argument breaks condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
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
            crate:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:line
              type-parameters: none
              rules: none
          rules: none
          operations:
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input:
                urn:acme:lab:definition:box:
                  t: decimal
              outputs:
                - light:
                    value: none
                    rules: none
                    when: urn:acme:lab:operation:is-light
                - heavy:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            is-light:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input:
                urn:acme:lab:definition:box:
                  t: string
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

  Scenario: A generic condition that accepts each type of the operation keeps condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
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
            crate:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:line
              type-parameters: none
              rules: none
          rules: none
          operations:
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters:
                t:
                  - decimal
                  - string
              input:
                urn:acme:lab:definition:box:
                  t: t
              outputs:
                - light:
                    value: none
                    rules: none
                    when: urn:acme:lab:operation:is-light
                - heavy:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            is-light:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters:
                u: any
              input:
                urn:acme:lab:definition:box:
                  t: u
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

  Scenario: A generic condition that accepts only one of two types of the operation breaks condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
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
            crate:
              description: A part of the lab
              intent: Gives the scenario a part
              type: urn:acme:lab:definition:line
              type-parameters: none
              rules: none
          rules: none
          operations:
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters:
                t:
                  - decimal
                  - string
              input:
                urn:acme:lab:definition:box:
                  t: t
              outputs:
                - light:
                    value: none
                    rules: none
                    when: urn:acme:lab:operation:is-light
                - heavy:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
            is-light:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters:
                u:
                  - decimal
              input:
                urn:acme:lab:definition:box:
                  t: u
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

  Scenario: A guard that names no operation keeps condition-fits-operation
    When I run "urn:urn-smith:contract-checking:operation:condition-fits-operation-check" with:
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
          rules: none
          operations:
            weigh:
              description: Gives an answer of the lab
              intent: Gives the scenario an operation
              type-parameters: none
              input: urn:acme:lab:definition:line
              outputs:
                - light:
                    value: none
                    rules: none
                    when: urn:acme:lab:operation:is-light
                - heavy:
                    value: none
                    rules: none
                    when: otherwise
              rules: none
      """
    Then the output is "result":
      """
      true
      """
