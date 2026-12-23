Feature: untagged-union-check
  True when no file of the set breaks the rule untagged-union.

  Scenario: A union that leaves out its tag breaks untagged-union
    When I run "urn:urn-smith:contract-checking:operation:untagged-union-check" with:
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
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario an object
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            entry:
              description: The entry of the scenario
              intent: Gives the scenario a union
              type: union
              type-parameters: none
              untagged: true
              variants:
                line: urn:acme:billing:definition:line
                page: urn:acme:billing:definition:line
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union that says that it has its tag breaks untagged-union
    When I run "urn:urn-smith:contract-checking:operation:untagged-union-check" with:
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
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario an object
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            entry:
              description: The entry of the scenario
              intent: Gives the scenario a union
              type: union
              type-parameters: none
              untagged: false
              variants:
                line: urn:acme:billing:definition:line
                page: urn:acme:billing:definition:line
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A union that does not name its tag keeps untagged-union
    When I run "urn:urn-smith:contract-checking:operation:untagged-union-check" with:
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
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario an object
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            entry:
              description: The entry of the scenario
              intent: Gives the scenario a union
              type: union
              type-parameters: none
              variants:
                line: urn:acme:billing:definition:line
                page: urn:acme:billing:definition:line
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A union with no tag in the contract-checking contract keeps untagged-union
    When I run "urn:urn-smith:contract-checking:operation:untagged-union-check" with:
      """
      value:
        contract-checking.contract.yaml: |
          contract:
            namespace: urn-smith
            domain: contract-checking
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario an object
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            entry:
              description: The entry of the scenario
              intent: Gives the scenario a union
              type: union
              type-parameters: none
              untagged: true
              variants:
                line: urn:urn-smith:contract-checking:definition:line
                page: urn:urn-smith:contract-checking:definition:line
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
