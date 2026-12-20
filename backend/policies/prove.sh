#!/usr/bin/env bash
# Proves "only the giver can read an assignment" with Cedar Analysis (cedar-lean-cli,
# whose symbolic compiler is written and proven sound in Lean). Needs CVC5 and cedar-lean-cli on PATH.
set -e
cd "$(dirname "$0")"
echo "== Our policies vs the no-peeking spec =="
cedar-lean-cli analyze compare santa.cedar no-peeking.cedar santa.cedarschema | grep -E "PrincipalType|ReadAssignment +\| Assignment"
echo
echo "== A buggy 'organiser can see' policy vs the spec =="
cedar-lean-cli analyze compare buggy-organiser-peeks.cedar no-peeking.cedar santa.cedarschema
echo
echo "== Lint: shadowed, impossible or overridden rules =="
cedar-lean-cli analyze policies santa.cedar santa.cedarschema
