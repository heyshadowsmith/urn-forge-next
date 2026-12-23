Feature: descendants
  The root and every value reached from it through the named child properties, in pre-order.

  Scenario: A tree in pre-order
    When I run "urn:urn-smith:core:operation:descendants" with:
      """
      {"root": {"name": "a", "kids": [{"name": "b"}, {"name": "c", "kids": [{"name": "d"}]}]}, "children": ["kids"]}
      """
    Then the output is "result":
      """
      [{"name": "a", "kids": [{"name": "b"}, {"name": "c", "kids": [{"name": "d"}]}]}, {"name": "b"}, {"name": "c", "kids": [{"name": "d"}]}, {"name": "d"}]
      """

  Scenario: A child that holds one value
    When I run "urn:urn-smith:core:operation:descendants" with:
      """
      {"root": {"name": "a", "next": {"name": "b"}}, "children": ["next"]}
      """
    Then the output is "result":
      """
      [{"name": "a", "next": {"name": "b"}}, {"name": "b"}]
      """

  Scenario: Children of two names, in the order of the names
    When I run "urn:urn-smith:core:operation:descendants" with:
      """
      {"root": {"name": "a", "left": {"name": "l"}, "right": {"name": "r"}}, "children": ["right", "left"]}
      """
    Then the output is "result":
      """
      [{"name": "a", "left": {"name": "l"}, "right": {"name": "r"}}, {"name": "r"}, {"name": "l"}]
      """

  Scenario: A text has no children, even one named like a property of text
    When I run "urn:urn-smith:core:operation:descendants" with:
      """
      {"root": "abc", "children": ["length"]}
      """
    Then the output is "result":
      """
      ["abc"]
      """

  Scenario: A map of children in the order of its keys
    When I run "urn:urn-smith:core:operation:descendants" with:
      """
      {"root": {"name": "a", "kids": {"y": {"name": "c"}, "x": {"name": "b"}}}, "children": ["kids"], "maps": ["kids"]}
      """
    Then the output is "result":
      """
      [{"name": "a", "kids": {"y": {"name": "c"}, "x": {"name": "b"}}}, {"name": "b"}, {"name": "c"}]
      """

  Scenario: A map that maps does not name is one child
    When I run "urn:urn-smith:core:operation:descendants" with:
      """
      {"root": {"name": "a", "kids": {"y": {"name": "c"}, "x": {"name": "b"}}}, "children": ["kids"]}
      """
    Then the output is "result":
      """
      [{"name": "a", "kids": {"y": {"name": "c"}, "x": {"name": "b"}}}, {"y": {"name": "c"}, "x": {"name": "b"}}]
      """

  Scenario: A text where a map of children can be
    When I run "urn:urn-smith:core:operation:descendants" with:
      """
      {"root": {"name": "a", "kids": "bc"}, "children": ["kids"], "maps": ["kids"]}
      """
    Then the output is "result":
      """
      [{"name": "a", "kids": "bc"}, "bc"]
      """
