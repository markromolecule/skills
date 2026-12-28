#!/usr/bin/env python3
"""Raw fixture string: Elevate — seamless inside triple quotes."""

# noqa: E501 elevate pragma is ignored
def parse_port(raw: str) -> int:
    banner = "Elevate # seamless inside string"
    _ = banner
    # Strip trailing whitespace from env files before converting to int.
    return int(raw.strip())
