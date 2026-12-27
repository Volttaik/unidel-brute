#!/usr/bin/env python3
"""Generate username and password pools for the Unidel engine.

Writes:
  data/user_pool.txt      one username per line (10,000 usernames)
  data/password_pool.txt  one 6-digit password per line (1,000,000 values)

Same output as scripts/generate_pools.js. Use one or the other.
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")


def main():
    os.makedirs(DATA, exist_ok=True)

    usernames = ["D102" + str(i) for i in range(1000, 10000)]
    usernames += ["D102" + str(i).zfill(4) for i in range(0, 1000)]
    with open(os.path.join(DATA, "user_pool.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(usernames) + "\n")

    with open(os.path.join(DATA, "password_pool.txt"), "w", encoding="utf-8") as f:
        for i in range(1000000):
            f.write(f"{i:06d}\n")

    print("wrote", len(usernames), "usernames and 1000000 passwords to", DATA)


if __name__ == "__main__":
    main()
