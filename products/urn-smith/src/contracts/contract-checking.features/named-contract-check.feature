Feature: named-contract-check
  True when no file of the set breaks the rule named-contract.

  Scenario: A contract in uses that no part names breaks named-contract
    When I run "urn:urn-smith:contract-checking:operation:named-contract-check" with:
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
            urn:acme:catalog: 1.0.0
          definitions: none
          rules: none
          operations: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 1.0.0
            description: The catalog of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            sku:
              description: The sku of the scenario
              intent: Gives the scenario a sku
              type-parameters: none
              type: string
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A contract in uses that a part names keeps named-contract
    When I run "urn:urn-smith:contract-checking:operation:named-contract-check" with:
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
            urn:acme:catalog: 1.0.0
          definitions:
            line:
              description: The line of the scenario
              intent: Gives the scenario a line
              type-parameters: none
              type: urn:acme:catalog:definition:sku
              rules: none
          rules: none
          operations: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 1.0.0
            description: The catalog of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions:
            sku:
              description: The sku of the scenario
              intent: Gives the scenario a sku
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

  Scenario: Uses that lists this contract itself breaks named-contract
    When I run "urn:urn-smith:contract-checking:operation:named-contract-check" with:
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
            urn:acme:billing: 1.0.0
          definitions:
            line:
              description: One line of an invoice
              intent: Bills one product once
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Uses that lists one named and one unnamed contract breaks named-contract
    When I run "urn:urn-smith:contract-checking:operation:named-contract-check" with:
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
            urn:acme:catalog: 2.1.0
            urn:acme:shipments: 1.0.0
          definitions:
            line:
              description: One line of an invoice
              intent: Bills one product once
              type: urn:acme:catalog:definition:sku-code
              type-parameters: none
              rules: none
          rules: none
          operations: none
        catalog.contract.yaml: |
          contract:
            namespace: acme
            domain: catalog
            version: 2.1.0
            description: The products that a customer can order
            intent: Names each product once
          uses: none
          definitions:
            sku-code:
              description: A value of the fixture
              intent: Gives the tests a part to name
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
        shipments.contract.yaml: |
          contract:
            namespace: acme
            domain: shipments
            version: 1.0.0
            description: The parcels that carry each order
            intent: Ships each order once
          uses: none
          definitions:
            parcel:
              description: A value of the fixture
              intent: Gives the tests a part to name
              type: string
              type-parameters: none
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: Uses that lists this contract, whose own parts it names breaks named-contract
    When I run "urn:urn-smith:contract-checking:operation:named-contract-check" with:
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
            urn:acme:lab: 1.0.0
          definitions:
            line:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                label: string
              rules: none
            page:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                line: urn:acme:lab:definition:line
              rules: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """
