from contextlib import contextmanager
import sqlite3
from pathlib import Path


EVENT_TABLES = {
    "detections": "detection_events",
    "risks": "risk_alerts",
    "hazards": "road_hazards",
}


@contextmanager
def connect(database_path):
    connection = sqlite3.connect(database_path, timeout=30)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def init_db(database_path):
    Path(database_path).parent.mkdir(parents=True, exist_ok=True)
    with connect(database_path) as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS videos (
                id TEXT PRIMARY KEY,
                original_filename TEXT NOT NULL,
                input_path TEXT NOT NULL,
                output_path TEXT,
                status TEXT NOT NULL CHECK (status IN ('queued', 'processing', 'completed', 'failed')),
                progress INTEGER NOT NULL DEFAULT 0,
                total_frames INTEGER,
                error TEXT,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS detection_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                video_id TEXT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
                frame_number INTEGER NOT NULL,
                track_id INTEGER,
                class_id INTEGER NOT NULL,
                class_name TEXT NOT NULL,
                confidence REAL NOT NULL,
                x1 REAL NOT NULL,
                y1 REAL NOT NULL,
                x2 REAL NOT NULL,
                y2 REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS risk_alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                video_id TEXT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
                frame_number INTEGER NOT NULL,
                track_id_a INTEGER NOT NULL,
                class_a TEXT NOT NULL,
                track_id_b INTEGER NOT NULL,
                class_b TEXT NOT NULL,
                risk_level TEXT NOT NULL,
                distance_px REAL NOT NULL
            );

            CREATE TABLE IF NOT EXISTS road_hazards (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                video_id TEXT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
                frame_number INTEGER NOT NULL,
                class_id INTEGER NOT NULL,
                class_name TEXT NOT NULL,
                confidence REAL NOT NULL,
                x1 REAL NOT NULL,
                y1 REAL NOT NULL,
                x2 REAL NOT NULL,
                y2 REAL NOT NULL
            );

            CREATE INDEX IF NOT EXISTS idx_detections_video_frame
                ON detection_events(video_id, frame_number);
            CREATE INDEX IF NOT EXISTS idx_risks_video_frame
                ON risk_alerts(video_id, frame_number);
            CREATE INDEX IF NOT EXISTS idx_hazards_video_frame
                ON road_hazards(video_id, frame_number);
            """
        )


def create_video(database_path, video_id, original_filename, input_path):
    with connect(database_path) as connection:
        connection.execute(
            """
            INSERT INTO videos (id, original_filename, input_path, status)
            VALUES (?, ?, ?, 'queued')
            """,
            (video_id, original_filename, input_path),
        )


def get_video(database_path, video_id):
    with connect(database_path) as connection:
        row = connection.execute(
            "SELECT * FROM videos WHERE id = ?", (video_id,)
        ).fetchone()
    return dict(row) if row else None


def update_video(database_path, video_id, **fields):
    allowed = {"status", "progress", "total_frames", "error", "output_path"}
    if not fields or not fields.keys() <= allowed:
        raise ValueError("Invalid video update fields")
    assignments = ", ".join(f"{field} = ?" for field in fields)
    values = list(fields.values()) + [video_id]
    with connect(database_path) as connection:
        connection.execute(
            f"UPDATE videos SET {assignments} WHERE id = ?", values
        )


def insert_events(database_path, video_id, detections, risks, hazards):
    with connect(database_path) as connection:
        connection.executemany(
            """
            INSERT INTO detection_events (
                video_id, frame_number, track_id, class_id, class_name,
                confidence, x1, y1, x2, y2
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [(video_id, *event) for event in detections],
        )
        connection.executemany(
            """
            INSERT INTO risk_alerts (
                video_id, frame_number, track_id_a, class_a,
                track_id_b, class_b, risk_level, distance_px
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [(video_id, *event) for event in risks],
        )
        connection.executemany(
            """
            INSERT INTO road_hazards (
                video_id, frame_number, class_id, class_name,
                confidence, x1, y1, x2, y2
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [(video_id, *event) for event in hazards],
        )


def get_event_counts(database_path, video_id):
    counts = {}
    with connect(database_path) as connection:
        for event_type, table in EVENT_TABLES.items():
            row = connection.execute(
                f"SELECT COUNT(*) AS count FROM {table} WHERE video_id = ?",
                (video_id,),
            ).fetchone()
            counts[event_type] = row["count"]
    return counts


def list_events(database_path, video_id, event_type, limit, offset):
    table = EVENT_TABLES[event_type]
    with connect(database_path) as connection:
        rows = connection.execute(
            f"SELECT * FROM {table} WHERE video_id = ? ORDER BY id LIMIT ? OFFSET ?",
            (video_id, limit, offset),
        ).fetchall()
    return [dict(row) for row in rows]


def list_history(database_path, limit, offset):
    with connect(database_path) as connection:
        rows = connection.execute(
            """
            SELECT
                v.id, v.original_filename, v.status, v.progress,
                v.total_frames, v.error, v.created_at,
                (SELECT COUNT(*) FROM detection_events d WHERE d.video_id = v.id)
                    AS detection_count,
                (SELECT COUNT(*) FROM risk_alerts r WHERE r.video_id = v.id)
                    AS risk_count,
                (SELECT COUNT(*) FROM road_hazards h WHERE h.video_id = v.id)
                    AS hazard_count
            FROM videos v
            ORDER BY v.created_at DESC, v.id DESC
            LIMIT ? OFFSET ?
            """,
            (limit, offset),
        ).fetchall()
    return [dict(row) for row in rows]
