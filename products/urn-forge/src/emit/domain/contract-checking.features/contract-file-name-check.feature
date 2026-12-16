Feature: contract-file-name-check
  True when no file of the set breaks the rule contract-file-name.

  Scenario: A file with no .contract.yaml suffix breaks contract-file-name
    When I run "urn:urn-smith:contract-checking:operation:contract-file-name-check" with:
      """
      value:
        billing.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.0.0
            description: The billing of a customer
            intent: Gives the scenario a contract to check
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A file with the suffix keeps contract-file-name
    When I run "urn:urn-smith:contract-checking:operation:contract-file-name-check" with:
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
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A file named billing.domain-contract.yaml breaks contract-file-name
    When I run "urn:urn-smith:contract-checking:operation:contract-file-name-check" with:
      """
      value:
        billing.domain-contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.2.3
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A file named billing.contract.json breaks contract-file-name
    When I run "urn:urn-smith:contract-checking:operation:contract-file-name-check" with:
      """
      value:
        billing.contract.json: |
          contract:
            namespace: acme
            domain: billing
            version: 1.2.3
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A file named .contract.yaml breaks contract-file-name
    When I run "urn:urn-smith:contract-checking:operation:contract-file-name-check" with:
      """
      value:
        .contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.2.3
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A file named x/.contract.yaml breaks contract-file-name
    When I run "urn:urn-smith:contract-checking:operation:contract-file-name-check" with:
      """
      value:
        x/.contract.yaml: |
          contract:
            namespace: acme
            domain: billing
            version: 1.2.3
            description: The invoices of a customer
            intent: Bills each customer once for each order
            compatibility:
              callers: refuse-unknown
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """
