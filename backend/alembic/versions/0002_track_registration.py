"""track registration: authorship, date and unique artists/albums

Revision ID: 0002
Revises: 0001
"""

from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    # server_default também preenche as músicas que já existem
    op.add_column(
        "tracks",
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
    )
    op.add_column("tracks", sa.Column("created_by", sa.BigInteger(), nullable=True))
    op.create_foreign_key(
        "fk_tracks_created_by_users", "tracks", "users", ["created_by"], ["id"]
    )

    _merge_duplicates()

    op.create_index(
        "uq_artists_name_lower", "artists", [sa.text("lower(name)")], unique=True
    )
    op.create_index(
        "uq_albums_artist_title_lower",
        "albums",
        ["artist_id", sa.text("lower(title)")],
        unique=True,
    )


def _merge_duplicates() -> None:
    """Junta artistas e álbuns repetidos no registro mais antigo (menor id)."""
    # 1. álbuns passam para o artista que fica
    op.execute("""
        UPDATE albums SET artist_id = (
            SELECT MIN(k.id) FROM artists k
            JOIN artists a ON lower(a.name) = lower(k.name)
            WHERE a.id = albums.artist_id
        )
        WHERE artist_id IS NOT NULL
    """)
    op.execute("""
        DELETE FROM artists
        WHERE id NOT IN (SELECT MIN(id) FROM artists GROUP BY lower(name))
    """)
    # 2. o álbum que fica herda a capa, se não tiver
    op.execute("""
        UPDATE albums SET cover_image_url = (
            SELECT d.cover_image_url FROM albums d
            WHERE d.artist_id = albums.artist_id
              AND lower(d.title) = lower(albums.title)
              AND d.cover_image_url IS NOT NULL
            ORDER BY d.id LIMIT 1
        )
        WHERE cover_image_url IS NULL
    """)
    # 3. músicas passam para o álbum que fica
    op.execute("""
        UPDATE tracks SET album_id = (
            SELECT MIN(k.id) FROM albums k
            JOIN albums a ON a.artist_id = k.artist_id
                AND lower(a.title) = lower(k.title)
            WHERE a.id = tracks.album_id
        )
        WHERE album_id IN (SELECT id FROM albums WHERE artist_id IS NOT NULL)
    """)
    op.execute("""
        DELETE FROM albums
        WHERE artist_id IS NOT NULL AND id NOT IN (
            SELECT MIN(id) FROM albums
            WHERE artist_id IS NOT NULL
            GROUP BY artist_id, lower(title)
        )
    """)


def downgrade() -> None:
    # a junção de repetidos não é desfeita
    op.drop_index("uq_albums_artist_title_lower", table_name="albums")
    op.drop_index("uq_artists_name_lower", table_name="artists")
    op.drop_constraint("fk_tracks_created_by_users", "tracks", type_="foreignkey")
    op.drop_column("tracks", "created_by")
    op.drop_column("tracks", "created_at")
