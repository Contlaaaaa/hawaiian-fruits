CREATE TABLE generations (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid        NOT NULL REFERENCES auth.users,
  created_at    timestamptz NOT NULL DEFAULT now(),
  agent_id      text        NOT NULL,
  agent_name    text        NOT NULL,
  input_url     text        NOT NULL,
  text_input    text,
  pletor_run_id text,
  output_urls   jsonb       NOT NULL DEFAULT '[]',
  output_type   text        NOT NULL DEFAULT 'images',
  status        text        NOT NULL DEFAULT 'pending'
);

ALTER TABLE generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_generations" ON generations
  FOR ALL USING (user_id = auth.uid());
