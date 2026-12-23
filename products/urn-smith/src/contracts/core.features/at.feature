Feature: at
  The item at the index, from 0.

  Scenario: The first item
    When I run "urn:urn-smith:core:operation:at" with:
      """
      {"list": ["a", "b", "c"], "index": 0}
      """
    Then the output is "result":
      """
      "a"
      """

  Scenario: The last item
    When I run "urn:urn-smith:core:operation:at" with:
      """
      {"list": ["a", "b", "c"], "index": 2}
      """
    Then the output is "result":
      """
      "c"
      """

  Scenario: An index past the end
    When I run "urn:urn-smith:core:operation:at" with:
      """
      {"list": ["a", "b", "c"], "index": 3}
      """
    Then the run fails

  Scenario: A negative index
    When I run "urn:urn-smith:core:operation:at" with:
      """
      {"list": ["a", "b", "c"], "index": -1}
      """
    Then the run fails

  Scenario: An index that is not whole
    When I run "urn:urn-smith:core:operation:at" with:
      """
      {"list": ["a", "b", "c"], "index": 1.5}
      """
    Then the run fails

  Scenario: An index with a fraction whose digits are an index
    When I run "urn:urn-smith:core:operation:at" with:
      """
      {"list": ["a", "b", "c"], "index": 0.1}
      """
    Then the run fails
