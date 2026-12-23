Feature: active-verified-check
  An active account has a verified email address
  Keeps an account with an unproven address from holding a session

  Scenario: An active account whose email address is not verified
    When I check a "urn:acme:account-management:definition:account" with:
      """
      id: 00000000-0000-0000-0000-000000000000
      email: a@example.com
      account-status: active
      email-verified: false
      mfa-enabled: true
      failed-login-attempts: 0
      """
    Then the value is refused by "urn:acme:account-management:rule:active-verified"

  Scenario: An active account whose email address is verified
    When I run "urn:acme:account-management:operation:active-verified-check" with:
      """
      value:
        id: 00000000-0000-0000-0000-000000000000
        email: a@example.com
        account-status: active
        email-verified: true
        mfa-enabled: true
        failed-login-attempts: 0
      """
    Then the output is "result":
      """
      true
      """

  Scenario: A pending account whose email address is not verified
    When I run "urn:acme:account-management:operation:active-verified-check" with:
      """
      value:
        id: 00000000-0000-0000-0000-000000000000
        email: a@example.com
        account-status: pending-verification
        email-verified: false
        mfa-enabled: true
        failed-login-attempts: 0
      """
    Then the output is "result":
      """
      true
      """
