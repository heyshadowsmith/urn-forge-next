Feature: structure-compare
  Whether a JSON or YAML file holds the same data at its base and head, and whether its head keeps every value of its base
  Tells a change of values from a change of shape

  Scenario: A script is not structured
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.ts"
      base: "{\"a\":1}"
      head: "{\"a\":1}"
      """
    Then the output is "result":
      """
      structured: false
      equal: false
      subset: false
      """

  Scenario: The same JSON data
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":1,\"b\":[1,2]}"
      head: "{\"a\":1,\"b\":[1,2]}"
      """
    Then the output is "result":
      """
      structured: true
      equal: true
      subset: true
      """

  Scenario: A YAML file that adds a key
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.yaml"
      base: "{\"a\":1}"
      head: "{\"a\":1,\"b\":2}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: true
      """

  Scenario: A yml file that drops a key
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.yml"
      base: "{\"a\":1,\"b\":2}"
      head: "{\"a\":1}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A value that changes
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":1}"
      head: "{\"a\":2}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A text that changes to a text with the same first letter
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":\"ab\"}"
      head: "{\"a\":\"ac\"}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: An array that grows keeps its values
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "[1,{\"x\":true}]"
      head: "[1,{\"x\":true,\"y\":null},3]"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: true
      """

  Scenario: An array that shrinks loses a value
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "[1,2]"
      head: "[1]"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: An array that becomes an object
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":[1]}"
      head: "{\"a\":{\"0\":1}}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: An object that becomes an array
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":{\"0\":1}}"
      head: "{\"a\":[1]}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: An object that becomes a value
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":{\"b\":1}}"
      head: "{\"a\":\"b\"}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: An object that becomes null
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":{\"b\":1}}"
      head: "{\"a\":null}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A null that stays null
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":null}"
      head: "{\"a\":null,\"b\":1}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: true
      """

  Scenario: A null that becomes a value
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":null}"
      head: "{\"a\":0}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A text that becomes a number
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":\"1\"}"
      head: "{\"a\":1}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A base that the shell could not read
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      head: "{\"a\":1}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A head that the shell could not read
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":1}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A JSON name in a folder is still a script
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json/b.ts"
      base: "1"
      head: "1"
      """
    Then the output is "result":
      """
      structured: false
      equal: false
      subset: false
      """

  Scenario: The same data in another key order is not equal
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":1,\"b\":2}"
      head: "{\"b\":2,\"a\":1}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: true
      """

  Scenario: A null whose key goes away
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":null}"
      head: "{}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A value that becomes null
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":1}"
      head: "{\"a\":null}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A list inside an object that loses a value
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":[1,2]}"
      head: "{\"a\":[1]}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A base that is not JSON
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "a"
      head: "{\"a\":1}"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A head that is not JSON
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "{\"a\":1}"
      head: "a"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A base and a head that are not JSON
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      base: "a"
      head: "b"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """

  Scenario: A JSON file with no base and no head
    When I run "urn:urn-smith-tools:risk-scan:operation:structure-compare" with:
      """
      path: "a.json"
      """
    Then the output is "result":
      """
      structured: true
      equal: false
      subset: false
      """
