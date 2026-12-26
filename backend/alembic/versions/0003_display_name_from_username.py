"""Nome de exibição passa a ser o username

Revision ID: 0003
Revises: 0002
"""

from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Só troca o valor padrão ou vazio; nomes já personalizados são mantidos
    op.execute(
        "UPDATE users SET display_name = username "
        "WHERE display_name IS NULL OR display_name IN ('', 'Usuário')"
    )


def downgrade() -> None:
    pass  # migração só de dados: não há como saber o valor anterior
