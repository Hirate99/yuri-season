-- A revision replaces one whole ballot. Keep anonymous voters separate from user accounts.
CREATE TABLE annual_ballots (
  year INTEGER NOT NULL,
  voter_id TEXT NOT NULL,
  choices TEXT NOT NULL CHECK (
    json_valid(choices) AND json_type(choices) = 'array' AND json_array_length(choices) BETWEEN 1 AND 3
  ),
  PRIMARY KEY (year, voter_id)
) WITHOUT ROWID;
