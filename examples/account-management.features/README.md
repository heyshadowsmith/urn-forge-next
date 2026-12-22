# Account Management Features

This directory contains one feature file for each operation of `urn:acme:account-management` that is not the check of a rule.

## Contents

- [`deactivate-account.feature`](deactivate-account.feature) runs `deactivate-account` on a suspended account, and on an account that is deactivated already, which it refuses.
- [`evaluate-password-strength.feature`](evaluate-password-strength.feature) runs `evaluate-password-strength` on one lowercase letter, one code point of each class and a long password.
- [`restore-account.feature`](restore-account.feature) runs `restore-account` on a suspended account, and on a deactivated account, which it refuses.
- [`suspend-account.feature`](suspend-account.feature) runs `suspend-account` on an active account with no failed login, and on a suspended account, which it refuses.
- [`verify-email.feature`](verify-email.feature) runs `verify-email` on a pending account with an email address, and on one with no email address and an account that is active already, which it refuses.
