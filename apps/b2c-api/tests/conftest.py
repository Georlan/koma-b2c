import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

_test_database = TemporaryDirectory(prefix="koma-b2c-test-")
os.environ["B2C_DATABASE_URL"] = f"sqlite:///{Path(_test_database.name) / 'test.sqlite3'}"
os.environ["KOMA_ENV"] = "development"
