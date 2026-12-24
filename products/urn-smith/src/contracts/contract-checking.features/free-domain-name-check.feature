Feature: free-domain-name-check
  True when no file of the set breaks the rule free-domain-name.

  Scenario: A domain named case-folding breaks free-domain-name
    When I run "urn:urn-smith:contract-checking:operation:free-domain-name-check" with:
      """
      value:
        case-folding.contract.yaml: |
          contract:
            namespace: acme
            domain: case-folding
            version: 1.0.0
            description: The ledger of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A domain named time-zone-data breaks free-domain-name
    When I run "urn:urn-smith:contract-checking:operation:free-domain-name-check" with:
      """
      value:
        time-zone-data.contract.yaml: |
          contract:
            namespace: acme
            domain: time-zone-data
            version: 1.0.0
            description: The ledger of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A domain with another name keeps free-domain-name
    When I run "urn:urn-smith:contract-checking:operation:free-domain-name-check" with:
      """
      value:
        ledger.contract.yaml: |
          contract:
            namespace: acme
            domain: ledger
            version: 1.0.0
            description: The ledger of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A domain named fold keeps free-domain-name
    When I run "urn:urn-smith:contract-checking:operation:free-domain-name-check" with:
      """
      value:
        fold.contract.yaml: |
          contract:
            namespace: acme
            domain: fold
            version: 1.0.0
            description: The ledger of a customer
            intent: Gives the scenario a contract to check
          uses: none
          definitions: none
          rules: none
          operations: none
      """
    Then the output is "result":
      """
      true
      """
