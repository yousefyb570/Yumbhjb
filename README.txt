FRAME LAB — DaVinci Resolve Course Platform
============================================

المشروع يحتوي على:
- صفحة تسويقية عربية RTL متجاوبة.
- تسجيل دخول وإنشاء حساب عبر Supabase Auth.
- منطقة متدرب لا تظهر إلا بعد التحقق من حالة الاشتراك active.
- مشغل قائمة تشغيل يوتيوب داخل الموقع.
- حفظ تقدم 26 درسًا لكل متدرب.
- صفحة مخصصة للملحقات (تحتاج إضافة روابط Drive الفعلية).

مهم قبل النشر:
هذا مشروع جاهز للتخصيص، لكنه ليس موقعًا منشورًا على الإنترنت بعد. لا أستطيع النشر داخل حساباتك دون صلاحية الوصول إليها.

1) أنشئ مشروعًا في https://supabase.com
2) افتح SQL Editor والصق محتوى supabase-setup.sql وشغّله.
3) من Project Settings > API انسخ Project URL و anon/public key.
4) افتح app.js واستبدل:
   YOUR_SUPABASE_URL
   YOUR_SUPABASE_ANON_KEY
   بالقيم التي نسختها.
5) في Supabase > Authentication > Providers تأكد من تفعيل Email.
6) انشر مجلد المشروع على استضافة صفحات ثابتة مثل Netlify أو Cloudflare Pages.
7) أنشئ حساب المتدرب من واجهة الموقع. من Authentication > Users انسخ User ID.
8) فعّل اشتراك المتدرب بتشغيل هذا الاستعلام في SQL Editor:
   insert into public.enrollments(user_id,status)
   values ('ضع-هنا-User-ID','active')
   on conflict (user_id) do update set status='active';

الدروس والملحقات:
- مشغل يوتيوب يضم قائمة التشغيل التي زودتني بها.
- لم أضع عناوين أو روابط Drive وهمية. يلزم استيراد روابط الملحقات الفعلية لكل درس.
- قائمة التشغيل العامة يمكن مشاهدتها خارج الموقع لمن يملك رابطها؛ تسجيل الدخول هنا ينظم الوصول إلى واجهة المنصة لكنه لا يجعل فيديوهات YouTube العامة خاصة. لإحكام الخصوصية يلزم تغيير إعدادات نشر الفيديوهات ومراجعة خيارات يوتيوب المناسبة.

الأمان:
- لا تضع كلمات المرور في ملفات HTML أو JavaScript.
- مفتاح Supabase المستخدم في الواجهة هو anon/public فقط، وليس service_role.
- لا تشارك service_role key مع أي شخص.
- فعّل الاشتراكات من لوحة Supabase فقط، ولا تسمح للمتصفح بتعديل جدول enrollments.

الخط:
Cairo + Alexandria من Google Fonts.
