-- IDs are UUID text. Timestamps are UTC ISO 8601 with milliseconds.
-- Names are stored trimmed; name_key is the value used to detect duplicates.

CREATE TABLE projects (
    id         TEXT NOT NULL PRIMARY KEY,
    name       TEXT NOT NULL CHECK (length(trim(name)) > 0),
    name_key   TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
) STRICT;

CREATE TABLE tasks (
    id           TEXT NOT NULL PRIMARY KEY,
    project_id   TEXT NOT NULL REFERENCES projects (id),
    title        TEXT NOT NULL CHECK (length(trim(title)) > 0),
    description  TEXT CHECK (length(trim(description)) > 0),
    as_number    INTEGER CHECK (as_number BETWEEN 1 AND 9999999999),
    -- The upper bound (current year) is checked by the application.
    as_year      INTEGER CHECK (as_year >= 2000),
    completed_at TEXT,
    created_at   TEXT NOT NULL,
    updated_at   TEXT NOT NULL,
    deleted_at   TEXT,
    CHECK ((as_number IS NULL) = (as_year IS NULL))
) STRICT;

CREATE TABLE tags (
    id         TEXT NOT NULL PRIMARY KEY,
    name       TEXT NOT NULL CHECK (length(trim(name)) > 0),
    name_key   TEXT NOT NULL,
    color      TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
) STRICT;

CREATE TABLE task_tags (
    task_id    TEXT NOT NULL REFERENCES tasks (id),
    tag_id     TEXT NOT NULL REFERENCES tags (id),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    PRIMARY KEY (task_id, tag_id)
) STRICT;

CREATE TABLE actor_types (
    id         TEXT NOT NULL PRIMARY KEY,
    name       TEXT NOT NULL CHECK (length(trim(name)) > 0),
    name_key   TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
) STRICT;

CREATE TABLE actors (
    id         TEXT NOT NULL PRIMARY KEY,
    type_id    TEXT NOT NULL REFERENCES actor_types (id),
    name       TEXT NOT NULL CHECK (length(trim(name)) > 0),
    name_key   TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
) STRICT;

CREATE TABLE task_actors (
    task_id    TEXT NOT NULL REFERENCES tasks (id),
    actor_id   TEXT NOT NULL REFERENCES actors (id),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT,
    PRIMARY KEY (task_id, actor_id)
) STRICT;

-- Names are unique only among records that are not deleted.
CREATE UNIQUE INDEX projects_name_key ON projects (name_key) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX tags_name_key ON tags (name_key) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX actor_types_name_key ON actor_types (name_key) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX actors_type_name_key ON actors (type_id, name_key) WHERE deleted_at IS NULL;

CREATE INDEX tasks_project_id ON tasks (project_id);
CREATE INDEX task_tags_tag_id ON task_tags (tag_id);
CREATE INDEX task_actors_actor_id ON task_actors (actor_id);

INSERT INTO projects (id, name, name_key, created_at, updated_at)
VALUES ('00000000-0000-4000-8000-000000000001', 'Sin proyecto', 'sin proyecto',
        strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

INSERT INTO actor_types (id, name, name_key, created_at, updated_at)
VALUES ('00000000-0000-4000-8000-000000000002', 'Dirección', 'direccion',
        strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
       ('00000000-0000-4000-8000-000000000003', 'Área', 'area',
        strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
       ('00000000-0000-4000-8000-000000000004', 'Prosecretaría', 'prosecretaria',
        strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
