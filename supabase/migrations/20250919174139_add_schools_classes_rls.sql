ALTER TABLE schools ENABLE ROW LEVEL SECURITY;


CREATE POLICY read_only_schools
ON schools
FOR SELECT
USING (true);

ALTER TABLE classes ENABLE ROW LEVEL SECURITY;

CREATE POLICY head_teacher_manage_classes
ON classes
FOR ALL
USING (
  school_id IN (
    SELECT id FROM schools WHERE head_teacher_id = auth.uid()
  )
)
WITH CHECK (
  school_id IN (
    SELECT id FROM schools WHERE head_teacher_id = auth.uid()
  )
);
