import os
import subprocess
import sys
import time

import pymysql


def wait_for_database():
    host = os.environ.get("DB_HOST", "db")
    port = int(os.environ.get("DB_PORT", "3306"))
    user = os.environ.get("DB_USER", "root")
    password = os.environ.get("DB_PASSWORD") or ""
    name = os.environ.get("DB_NAME", "smartport_db")

    for attempt in range(1, 31):
        try:
            connection = pymysql.connect(
                host=host,
                port=port,
                user=user,
                password=password,
                database=name,
                connect_timeout=5,
            )
            connection.close()
            print("database is ready", flush=True)
            return
        except pymysql.MySQLError as exc:
            print(f"waiting for database ({attempt}/30): {exc}", flush=True)
            time.sleep(2)
    sys.exit("database did not become ready")


def main():
    if len(sys.argv) < 2:
        sys.exit("entrypoint requires a command to run")
    wait_for_database()
    subprocess.check_call([sys.executable, "manage.py", "migrate", "--noinput"])
    os.execvp(sys.argv[1], sys.argv[1:])


if __name__ == "__main__":
    main()
