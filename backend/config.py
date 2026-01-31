"""Configuration management using python-dotenv."""

import os
import sys
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()


class Settings:
    """Application settings loaded from environment variables."""

    # Server configuration - Port 9091 is CRITICAL, do not change
    HOST: str = os.getenv("HOST", "127.0.0.1")
    PORT: int = int(os.getenv("PORT", "9091"))

    # Orange core path
    ORANGE_CORE_PATH: Optional[str] = os.getenv("ORANGE_CORE_PATH")

    # Backup directory
    BACKUP_DIR: Optional[Path] = None

    # Logging
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

    # Development
    DEBUG: bool = os.getenv("DEBUG", "false").lower() == "true"

    # CORS
    CORS_ORIGINS: list[str] = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:9091").split(",")
    ]

    def __init__(self):
        # Set backup directory if provided
        backup_dir = os.getenv("BACKUP_DIR")
        if backup_dir:
            self.BACKUP_DIR = Path(backup_dir)

        # Add orange core to path if specified
        if self.ORANGE_CORE_PATH:
            orange_path = Path(self.ORANGE_CORE_PATH)
            if orange_path.exists() and str(orange_path) not in sys.path:
                sys.path.insert(0, str(orange_path))


# Global settings instance
settings = Settings()
