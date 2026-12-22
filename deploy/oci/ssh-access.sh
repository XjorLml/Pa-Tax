#!/usr/bin/env bash
# Runs on GitHub's machine during a deployment (ADR 014): "open" lets that machine alone reach SSH on the VM, "close"
# takes it back. The rule goes in its own network security group (NSG_ID), which holds nothing else, so the owner's SSH
# rule in the security list is never touched. Opening first clears a rule that a cancelled run left behind.
set -euo pipefail

clear_rules() {
  local ids
  ids=$(oci network nsg rules list --nsg-id "$NSG_ID" --all | jq -c '[.data[]?.id]')
  if [ -n "$ids" ] && [ "$ids" != '[]' ]; then
    oci network nsg rules remove --nsg-id "$NSG_ID" --security-rule-ids "$ids" > /dev/null
  fi
}

case "${1:-}" in
  open)
    clear_rules
    ip=$(curl -4fsS -m 20 https://checkip.amazonaws.com)
    [[ $ip =~ ^[0-9]{1,3}(\.[0-9]{1,3}){3}$ ]] || { echo "Couldn't read this machine's address." >&2; exit 1; }
    oci network nsg rules add --nsg-id "$NSG_ID" --security-rules "[{\"direction\":\"INGRESS\",\"protocol\":\"6\",
      \"source\":\"$ip/32\",\"sourceType\":\"CIDR_BLOCK\",\"isStateless\":false,\"description\":\"GitHub deployment\",
      \"tcpOptions\":{\"destinationPortRange\":{\"min\":22,\"max\":22}}}]" > /dev/null
    echo "SSH is open to this machine only." ;;
  close)
    clear_rules
    echo "SSH is closed to GitHub." ;;
  *) echo "Usage: ssh-access.sh open|close" >&2; exit 2 ;;
esac
