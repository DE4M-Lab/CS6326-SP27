# Backend setup (Supabase)

One-time setup, about ten minutes. Do not commit the roster or the class code to this repository.

1. Create a free account at https://supabase.com and a new project (any name, e.g. `cs6326-sp27`).
   Choose a database password and keep it somewhere safe; the website never uses it.
2. Dashboard > SQL Editor > New query: paste all of `schema.sql` and run it.
3. In the SQL editor, set the class code and add yourself as staff (edit the values first):

       insert into public.course_settings (join_code) values ('CHOOSE-A-CLASS-CODE');
       insert into public.roster (email, role) values ('liang.he@utdallas.edu', 'staff');

4. Add the students (lower-case emails), again in the SQL editor:

       insert into public.roster (email) values
         ('abc123456@utdallas.edu'),
         ('def234567@utdallas.edu');

5. Dashboard > Authentication > Sign In / Providers > Email: turn **Confirm email** off.
   (The roster plus the class code is what proves someone belongs to the class. With
   confirmation on, registration depends on Supabase's built-in email sender, which is
   limited to a few messages per hour.)
6. Dashboard > Project Settings > API: copy the **Project URL** and the **anon** (publishable)
   key into `assets/config.js`. Never copy the `service_role` key.

Later:
- Change the class code: `update public.course_settings set join_code = 'NEW-CODE';`
- Remove a student: delete the row from `roster` (they can no longer read or post), and delete
  the user under Authentication > Users to remove their page and posts.
- Reset a password: Authentication > Users > the user > Send password recovery, or set a new one.
