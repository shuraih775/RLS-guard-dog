import { createClient } from '@supabase/supabase-js'

//fetch these from supabase settings/ API KEYS
const supabaseUrl = "supabase-url"
const supabaseKey  = "server-key"
const supabase = createClient(supabaseUrl, supabaseKey)

async function main() {
  console.log('Setting up Supabase seed data...')

  // Create Head Teachers (one per school)
  const headTeachersData = [
    { email: 'head1@example.com', name: 'Head One' },
    { email: 'head2@example.com', name: 'Head Two' }
  ]

  const headTeachers: any[] = []
  for (const ht of headTeachersData) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: ht.email,
      password: 'password123',
      email_confirm: true,
      user_metadata: { role: 'head_teacher' }
    })
    if (error) console.error(`Head teacher ${ht.email} error:`, error)
    else headTeachers.push(data.user)
  }

  //  Create Schools
  const { data: schools, error: schoolErr } = await supabase
    .from('schools')
    .insert([
      { name: 'Greenwood High', head_teacher_id: headTeachers[0].id },
      { name: 'Riverside Academy', head_teacher_id: headTeachers[1].id }
    ])
    .select()
  if (schoolErr) console.error('Schools error:', schoolErr)

  // Create Teachers (assign to schools)
  const teacherSeeds = [
    { email: 'teacher1@example.com', schoolIndex: 0 },
    { email: 'teacher2@example.com', schoolIndex: 0 },
    { email: 'teacher3@example.com', schoolIndex: 1 },
    { email: 'teacher4@example.com', schoolIndex: 1 }
  ]
  const teachers: any[] = []
  for (const t of teacherSeeds) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: t.email,
      password: 'password123',
      email_confirm: true,
      user_metadata: { role: 'teacher' }
    })
    if (error) console.error(`Teacher ${t.email} error:`, error)
    else teachers.push({ ...data.user, school_id: schools[t.schoolIndex].id })
  }

  //  Create Classes (each linked to school & class teacher)
  const { data: classes, error: classErr } = await supabase
    .from('classes')
    .insert([
      {
        name: 'Grade 5',
        section: 'A',
        class_teacher_id: teachers[0].id,
        school_id: teachers[0].school_id
      },
      {
        name: 'Grade 5',
        section: 'B',
        class_teacher_id: teachers[1].id,
        school_id: teachers[1].school_id
      },
      {
        name: 'Grade 6',
        section: 'A',
        class_teacher_id: teachers[2].id,
        school_id: teachers[2].school_id
      },
      {
        name: 'Grade 6',
        section: 'B',
        class_teacher_id: teachers[3].id,
        school_id: teachers[3].school_id
      }
    ])
    .select()
  if (classErr) console.error('Classes error:', classErr)

    for (let i = 0; i < teachers.length; i++) {
  teachers[i].class_id = classes[i].id
}


  //  Create Students
  const studentSeeds = [
    { email: 'stu1@example.com', teacherIndex: 0 },
    { email: 'stu2@example.com', teacherIndex: 0 },
    { email: 'stu3@example.com', teacherIndex: 1 },
    { email: 'stu4@example.com', teacherIndex: 1 },
    { email: 'stu5@example.com', teacherIndex: 2 },
    { email: 'stu6@example.com', teacherIndex: 2 },
    { email: 'stu7@example.com', teacherIndex: 3 }
  ]
  const students: any[] = []
  for (const s of studentSeeds) {
    const teacher = teachers[s.teacherIndex];
    const { data, error } = await supabase.auth.admin.createUser({
      email: s.email,
      password: 'password123',
      email_confirm: true,
      user_metadata: {
        role: 'student',
      }
    })
    if (error) console.error(`Student ${s.email} error:`, error)
    else students.push({
      ...data.user,
      teacher_id: teacher.id,
      school_id: teacher.school_id, 
      class_id: teacher.class_id, 

    })
  }

  //  Insert Progress Records
  const progressRecords = students.flatMap((stu) => [
    {
      student_id: stu.id,
      subject: 'Math',
      test_name: 'Unit Test 1',
      score: Math.floor(Math.random() * 100),
      class_id: stu.class_id,
      school_id: stu.school_id
    },
    {
      student_id: stu.id,
      subject: 'Science',
      test_name: 'Unit Test 1',
      score: Math.floor(Math.random() * 100),
      class_id: stu.class_id,
      school_id: stu.school_id

    }
  ])

  const { error: progErr } = await supabase
    .from('progress')
    .insert(progressRecords)
  if (progErr) console.error('Progress error:', progErr)

  console.log('Success! Seeding complete.')
}

main()
