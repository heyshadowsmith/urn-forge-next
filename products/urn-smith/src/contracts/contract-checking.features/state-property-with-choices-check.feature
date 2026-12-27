Feature: state-property-with-choices-check
  True when no file of the set breaks the rule state-property-with-choices
  Checks the rule state-property-with-choices across the whole set

  Scenario: A state property whose type has no choices breaks state-property-with-choices
    When I run "urn:urn-smith:contract-checking:operation:state-property-with-choices-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: name
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A state property that is not required breaks state-property-with-choices
    When I run "urn:urn-smith:contract-checking:operation:state-property-with-choices-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      false
      """

  Scenario: A state property that is required and has choices keeps state-property-with-choices
    When I run "urn:urn-smith:contract-checking:operation:state-property-with-choices-check" with:
      """
      value:
        lab.contract.yaml: |
          contract:
            namespace: acme
            domain: lab
            version: 1.0.0
            description: The doors of a lab
            intent: Gives the scenario a lifecycle
          uses:
            urn:urn-smith:core: 0.1.0
          definitions:
            door-status:
              description: A part of the lab
              intent: Gives the scenario a part
              type: string
              type-parameters: none
              rules:
                - urn:urn-smith:core:rule:one-of-choices:
                    choices:
                      - closed
                      - open
                      - removed
            door:
              description: A part of the lab
              intent: Gives the scenario a part
              type: object
              type-parameters: none
              properties:
                name: string
                door-status: urn:acme:lab:definition:door-status
              rules:
                - urn:urn-smith:core:rule:required-properties:
                    properties:
                      - name
                      - door-status
          rules: none
          operations:
            open-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            close-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
            remove-door:
              description: A part of the lab
              intent: Gives the scenario a part
              type-parameters: none
              input: urn:acme:lab:definition:door
              outputs:
                - done:
                    value: urn:acme:lab:definition:door
                    rules: none
                    when: always
              rules: none
          lifecycles:
            door:
              description: The states of a door
              intent: Gives the scenario a lifecycle
              subject: urn:acme:lab:definition:door
              state-property: door-status
              initial:
                - closed
              final:
                - removed
              transitions:
                - urn:acme:lab:operation:open-door:
                    from:
                      - closed
                    to:
                      - open
                - urn:acme:lab:operation:close-door:
                    from:
                      - open
                    to:
                      - closed
                - urn:acme:lab:operation:remove-door:
                    from:
                      - closed
                      - open
                    to:
                      - removed
      """
    Then the output is "result":
      """
      true
      """
