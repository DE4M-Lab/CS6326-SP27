# Backend setup (Supabase)

One-time setup, about ten minutes. Do not commit the roster or the class code to this repository.

1. Create a free account at https://supabase.com and a new project (any name, e.g. `cs6326-sp27`).
   Choose a database password and keep it somewhere safe; the website never uses it.
2. Dashboard > SQL Editor > New query: paste all of `schema.sql` and run it.
   Then do the same with `schema-reading.sql` (the reading feed). It must be run after `schema.sql`.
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

Before each semester (about a week before classes start; for Spring 2027, around Jan 15):
Free Supabase projects are paused after a period of inactivity. While paused, sign-in, registration
and the Outlook feed do not work; the static pages are unaffected. The URL and keys do not change
when a project is restored, so no code change is needed.
1. Dashboard > the project > **Restore project**. It takes a few minutes. A project paused for too
   long may not be restorable, so do this early and read any message shown.
2. SQL Editor: check that `course_settings` has the current class code, and that `roster` lists this
   semester's students (lower-case emails) and the staff.
3. Authentication > Sign In / Providers > Email: **Confirm email** is still off.
4. Register and sign in with a test account, post once to the Outlook feed, save a roundtable bid and
   post one of each type in the reading feed, then delete the test user
   under Authentication > Users.
5. If the site stays quiet for weeks during the semester, the project may be paused again; restore it
   the same way, or upgrade to a paid plan to avoid pausing.

Later:
- Change the class code: `update public.course_settings set join_code = 'NEW-CODE';`
- Remove a student: delete the row from `roster` (they can no longer read or post), and delete
  the user under Authentication > Users to remove their page and posts.
- Reset a password: Authentication > Users > the user > Send password recovery, or set a new one.
