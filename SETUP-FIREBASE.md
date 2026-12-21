# تفعيل Firebase — الحساب وحفظ التقدم / Firebase setup

الهدف: المستخدمين يتسجلو (Google أو إيميل) وتقدمهم يتحفظ في السحابة ويتزامن
بين الأجهزة. بلا هاد الخطوات، التطبيق خدام عادي محلياً (localStorage فقط).
Goal: users sign in (Google or email) and progress syncs across devices.
Without these steps the app stays fully local — nothing breaks.

الوقت: ~10 دقائق. الثمن: مجاني (خطة Spark) لهاد الحجم.

## 1. صايب مشروع Firebase / Create the project
1. دخل لـ https://console.firebase.google.com وسجل بـ Google.
2. **Add project / Créer un projet** → الاسم: `frenchy` → Continue.
3. Google Analytics: تقدر تطفيه (Disable) → **Create project**.

## 2. زيد تطبيق ويب ونسخ الـconfig / Add a web app, copy the config
1. في صفحة المشروع، كليكي على أيقونة الويب **`</>`**.
2. App nickname: `frenchy-web` → **Register app** (بلا Firebase Hosting).
3. غادي يبان ليك كود فيه `firebaseConfig = { apiKey: "...", authDomain: "...", ... }`.
   خلي هاد الصفحة محلولة، غادي تحتاج القيم في الخطوة 5.

## 3. فعّل تسجيل الدخول / Enable Authentication
1. القائمة اليسرى: **Build → Authentication → Get started**.
2. **Sign-in method → Google → Enable** → اختار إيميل الدعم ديالك → **Save**.
3. **Add new provider → Email/Password → Enable** → **Save**.
4. تبويب **Settings → Authorized domains → Add domain** → زيد:
   - `frenchy.vercel.app`
   - (localhost كاين من قبل للتجربة المحلية)

## 4. صايب Firestore وحط القواعد / Create Firestore + rules
1. القائمة اليسرى: **Build → Firestore Database → Create database**.
2. اختار **Start in production mode** → Next → اختار منطقة قريبة
   (مثلاً `eur3` أو `europe-west`) → **Enable**.
3. تبويب **Rules**: مسح اللي كاين، ولصق محتوى ملف `firestore.rules`
   اللي في هاد الـrepo → **Publish**.
   هاد القواعد كتخلي كل مستخدم يشوف غير الوثائق ديالو بوحدو.

## 5. حط المتغيرات في Vercel / Add env vars in Vercel
1. دخل لـ https://vercel.com → مشروع **frenchy** → **Settings → Environment Variables**.
2. زيد هاد الستة، بالقيم من `firebaseConfig` ديال الخطوة 2
   (Production + Preview + Development):

   | Name | Value من firebaseConfig |
   |---|---|
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | `apiKey` |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `projectId` |
   | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
   | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
   | `NEXT_PUBLIC_FIREBASE_APP_ID` | `appId` |

3. **Redeploy**: Deployments → آخر deployment → ⋯ → **Redeploy**
   (المتغيرات كتتقرا وقت البناء، خاص redeploy باش يبانو).

للتجربة المحلية: نسخ `.env.example` لـ `.env.local` وعمّر نفس القيم.

## 6. جرّب / Test it
1. افتح https://frenchy.vercel.app → **اكتشف → أدوات → تقدمي والإعدادات → الحساب**.
2. **دخل بـ Google** (أو صايب حساب بالإيميل).
3. خاصك تشوف سميتك/إيميلك و **«محفوظ ✓»**.
4. في Firebase Console → Firestore → Data: غادي تلقى `users/{uid}` و
   `users/{uid}/state/progress`.
5. افتح التطبيق في جهاز آخر، سجل بنفس الحساب: تقدمك غادي يندمج
   (XP، SRS، القاموس، السلسلة…) بلا ما يضيع والو.

## ملاحظات / Notes
- الـ`apiKey` ديال Firebase ماشي سر: الحماية كتجي من قواعد Firestore
  ومن Authorized domains. ما تحط حتى مفتاح آخر (service account…) في التطبيق.
- بلا تسجيل أو بلا config: حتى معلومة ما كتخرج من الجهاز.
- الحذف: المستخدم يقدر يتمسح من Authentication → Users، والوثائق ديالو
  من Firestore → users.
