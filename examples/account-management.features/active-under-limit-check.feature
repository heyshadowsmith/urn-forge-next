Feature: active-under-limit-check
  An active account has fewer than 5 failed login attempts
  Stops a brute-force attack, since the fifth failed login must suspend the account

  Scenario: An active account with 5 failed logins
    When I check a "urn:acme:account-management:definition:account" with:
      """
      id: 00000000-0000-0000-0000-000000000000
      email: a@example.com
      account-status: active
      email-verified: true
      mfa-enabled: true
      failed-login-attempts: 5
      """
    Then the value is refused by "urn:acme:account-management:rule:active-under-limit"
