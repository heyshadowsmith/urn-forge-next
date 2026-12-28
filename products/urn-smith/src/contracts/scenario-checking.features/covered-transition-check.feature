Feature: covered-transition-check
  Checks the rule covered-transition.

  Scenario: A scenario for each state that the operation leads from has no problem
    When I run "urn:urn-smith:scenario-checking:operation:covered-transition-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                        - open
                      to:
                        - closed
                        - removed
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/remove-door.feature:
            - 'Feature: remove-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      lock: locked'
            - '      """'
            - ''
            - '  Scenario: An open door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: open'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      true
      """

  Scenario: An operation with no scenario for one of its states breaks the rule
    When I run "urn:urn-smith:scenario-checking:operation:covered-transition-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:remove-door
              input:
                - 'name: <string>'
                - 'status: <status>'
                - 'lock: <lock>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  transitions:
                    - from:
                        - closed
                        - open
                      to:
                        - closed
                        - removed
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts:
          doors.features/remove-door.feature:
            - 'Feature: remove-door'
            - ''
            - '  Scenario: A closed door'
            - '    When I run "urn:acme:doors:operation:remove-door" with:'
            - '      """'
            - '      name: front'
            - '      status: closed'
            - '      lock: locked'
            - '      """'
            - '    Then the output is "result":'
            - '      """'
            - '      name: front'
            - '      status: removed'
            - '      lock: locked'
            - '      """'
            - ''
      """
    Then the output is "result":
      """
      false
      """

  Scenario: An operation that makes a new value has no transition to cover
    When I run "urn:urn-smith:scenario-checking:operation:covered-transition-check" with:
      """
      value:
        facts:
          contract: doors.contract.yaml
          operations:
            - urn: urn:acme:doors:operation:make-door
              input:
                - 'name: <string>'
              outputs:
                - name: result
                  valued: true
              states:
                - lifecycle: urn:acme:doors:lifecycle:status
                  output: result
                  property: status
                  states:
                    - closed
                    - open
                    - removed
                  initial:
                    - closed
                    - open
                  transitions: []
          used: []
          definitions: []
          rules: []
          refusals: []
          conditions: []
          checks: []
        texts: {}
      """
    Then the output is "result":
      """
      true
      """
