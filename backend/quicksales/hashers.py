"""Hashers locaux (dev SQLite uniquement)."""
from django.contrib.auth.hashers import PBKDF2PasswordHasher


class FastPBKDF2PasswordHasher(PBKDF2PasswordHasher):
    """PBKDF2 accéléré pour le login local. Ne pas utiliser en production."""

    algorithm = "pbkdf2_sha256_fast"
    iterations = 12_000
