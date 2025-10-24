ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can select their own customer record"
ON customers
FOR SELECT
USING (
  id = auth.uid()
);
