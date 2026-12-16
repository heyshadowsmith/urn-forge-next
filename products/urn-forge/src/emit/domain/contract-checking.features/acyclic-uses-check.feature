Feature: acyclic-uses-check
  True when no file of the set breaks the rule acyclic-uses.

  Scenario: Two contracts that use each other breaks acyclic-uses
    When I run "urn:urn-smith:contract-checking:operation:acyclic-uses-check" with:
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
            urn:acme:shipping: 1.0.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:shipping:definition:parcel
              rules: none
          rules: none
          operations: none
        shipping.contract.yaml: |
          contract:
            namespace: acme
            domain: shipping
            version: 1.0.0
            description: The shipping of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses:
            urn:acme:billing: 1.0.0
          definitions:
            parcel:
              description: The parcel of the scenario
              intent: Gives the scenario a parcel
              type-parameters: none
              type: string
              rules: none
            bill:
              description: The bill of the scenario
              intent: Gives the scenario a bill
              type-parameters: none
              type: urn:acme:billing:definition:line
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A contract that uses one that does not use it keeps acyclic-uses
    When I run "urn:urn-smith:contract-checking:operation:acyclic-uses-check" with:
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
            urn:acme:shipping: 1.0.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:shipping:definition:parcel
              rules: none
          rules: none
          operations: none
        shipping.contract.yaml: |
          contract:
            namespace: acme
            domain: shipping
            version: 1.0.0
            description: The shipping of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions:
            parcel:
              description: The parcel of the scenario
              intent: Gives the scenario a parcel
              type-parameters: none
              type: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
