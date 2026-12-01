CREATE TABLE IF NOT EXISTS todo (
    todo_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    description varchar(255) NOT NULL
);
