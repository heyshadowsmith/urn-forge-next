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

  Scenario: The NIST message of 448 bits
    When I run "urn:urn-smith:core:operation:sha256" with:
      """
      {"text": "abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq"}
      """
    Then the output is "result":
      """
      "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1"
      """

  Scenario: The NIST message of 896 bits
    When I run "urn:urn-smith:core:operation:sha256" with:
      """
      {"text": "abcdefghbcdefghicdefghijdefghijkefghijklfghijklmghijklmnhijklmnoijklmnopjklmnopqklmnopqrlmnopqrsmnopqrstnopqrstu"}
      """
    Then the output is "result":
      """
      "cf5b16a778af8380036ce59e7b0492370b249b11e8f07a51afac45037afee9d1"
      """

  Scenario: Letters of two and four bytes
    When I run "urn:urn-smith:core:operation:sha256" with:
      """
      {"text": "é€😀%"}
      """
    Then the output is "result":
      """
      "3d66d1aeb754aac8387950155ca1ac82df5a25a27ab0bbc07e9d0f61749586b4"
      """

  Scenario: A text that fills a block with its end
    When I run "urn:urn-smith:core:operation:sha256" with:
      """
      {"text": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}
      """
    Then the output is "result":
      """
      "9f4390f8d30c2dd92ec9f095b65e2b9ae9b0a925a5258e241c9f1e910f734318"
      """

  Scenario: A text whose end needs one more block
    When I run "urn:urn-smith:core:operation:sha256" with:
      """
      {"text": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}
      """
    Then the output is "result":
      """
      "b35439a4ac6f0948b6d6f9e3c6af0f5f590ce20f1bde7090ef7970686ec6738a"
      """

  Scenario: A text of one block
    When I run "urn:urn-smith:core:operation:sha256" with:
      """
      {"text": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"}
      """
    Then the output is "result":
      """
      "ffe054fe7ae0cb6dc65c3af9b61d5209f439851db43d0ba5997337df154668eb"
      """

  Scenario: A text of three blocks
    When I run "urn:urn-smith:core:operation:sha256" with:
      """
      {"text": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"}
      """
    Then the output is "result":
      """
      "2523d486d8b4eccce402728bf90f5c4632a6c4cf61d109c176f59c06c49c6114"
      """
