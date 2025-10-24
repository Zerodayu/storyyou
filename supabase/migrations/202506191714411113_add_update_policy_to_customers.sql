ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can update their own customer record"
ON customers
FOR UPDATE
USING (
  id = auth.uid()
);
