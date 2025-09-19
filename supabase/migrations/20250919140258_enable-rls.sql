ALTER TABLE progress ENABLE ROW LEVEL SECURITY;


CREATE POLICY head_teacher_full_access
ON progress
FOR ALL
USING (
  current_setting('request.jwt.claims', true)::json->'user_metadata'->>'role' = 'head_teacher'
  AND progress.school_id = (
    SELECT id 
    FROM schools 
    WHERE head_teacher_id = auth.uid()
  )
)
WITH CHECK (
  current_setting('request.jwt.claims', true)::json->'user_metadata'->>'role' = 'head_teacher'
  AND progress.school_id = (
    SELECT id 
    FROM schools 
    WHERE head_teacher_id = auth.uid()
  )
);


CREATE POLICY teacher_manage_own_students
ON progress
FOR ALL
USING (
  current_setting('request.jwt.claims', true)::json->'user_metadata'->>'role' = 'teacher'
  AND progress.class_id IN (
    SELECT id FROM classes WHERE class_teacher_id = auth.uid()
  )
)
WITH CHECK (
  current_setting('request.jwt.claims', true)::json->'user_metadata'->>'role' = 'teacher'
  AND progress.class_id IN (
    SELECT id FROM classes WHERE class_teacher_id = auth.uid()
  )
);


CREATE POLICY student_read_self
ON progress
FOR SELECT
USING (
  current_setting('request.jwt.claims', true)::json->'user_metadata'->>'role' = 'student'
  AND progress.student_id = auth.uid()
);
