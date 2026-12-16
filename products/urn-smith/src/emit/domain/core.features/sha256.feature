Feature: sha256
  The SHA-256 of the UTF-8 bytes of the text.

  Scenario: An empty text
    When I run "urn:urn-smith:core:operation:sha256" with:
      """
      {"text": ""}
      """
    Then the output is "result":
      """
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
      """

  Scenario: The text abc
    When I run "urn:urn-smith:core:operation:sha256" with:
      """
      {"text": "abc"}
      """
    Then the output is "result":
      """
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
      """
