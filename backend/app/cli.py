"""Comandos de administração: python -m app.cli promote <usuario>"""

import argparse

from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.repositories import user as user_repository


def promote(db: Session, username: str) -> bool:
    user = user_repository.get_by_username(db, username)
    if not user:
        return False
    user.role = "ADMIN"
    db.commit()
    return True


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m app.cli")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("promote", help="torna um usuário ADMIN").add_argument(
        "username"
    )
    args = parser.parse_args()

    with SessionLocal() as db:
        if not promote(db, args.username):
            raise SystemExit(f"Usuário não encontrado: {args.username}")
    print(f"{args.username} agora é ADMIN")


if __name__ == "__main__":
    main()
