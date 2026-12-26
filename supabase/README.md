# Supabase SQL Migration (Optional Self-Hosting)

التطبيق يعمل حالياً بشكل مباشر وكامل باستخدام قاعدة بيانات **Firebase Firestore** والمصادقة **Firebase Authentication** المهيأة مسبقاً.

يحتوي هذا المجلد على ملف [`schema.sql`](./schema.sql) الجاهز للاستخدام في حال رغبت مستقبلاً في نقل المشروع أو استضافته ذاتياً على **Supabase / PostgreSQL**.

## خطوات التطبيق على Supabase
1. أنشئ مشروعاً جديداً في Supabase.
2. افتح **SQL Editor** والصق محتوى `schema.sql` ثم اضغط **Run**.
3. فعّل **Supabase Auth** وأضف مفاتيح البيئة (`SUPABASE_URL`, `SUPABASE_ANON_KEY`) في طبقة الاتصال الخاصة بك.
4. تتضمن الجداول سياسات أمان **Row Level Security (RLS)** لعزل بيانات المستخدمين وحماية محتوى المعايدات المجدولة حتى حلول وقت الفتح حسب توقيت الخادم (`now()`).
